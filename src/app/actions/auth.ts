'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import bcrypt from 'bcryptjs'
import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { getLang } from '@/lib/lang-server'
import { getClientIp } from '@/lib/request-ip'
import { clearLoginFailures, consumeRateLimit } from '@/lib/rate-limit'
import { isEmailConfigured, sendPasswordResetOtpEmail } from '@/lib/email'
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  generateResetOtp,
  hashResetOtp,
  parseOtpList,
  serializeOtpList,
  validateNewPassword,
  verifyStoredOtp,
} from '@/lib/password-reset'

const MIN_PASSWORD_LENGTH = 12

export async function gantiPasswordAction(formData: FormData) {
  const user = await requireRole('ADMIN')

  const newPassword = String(formData.get('newPassword') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    redirect('/ganti-password?error=pendek')
  }

  if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    redirect('/ganti-password?error=kombinasi')
  }

  if (newPassword !== confirmPassword) {
    redirect('/ganti-password?error=cocok')
  }

  const passwordHash = await bcrypt.hash(newPassword, 12)

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      mustChangePassword: false,
      sessionVersion: { increment: 1 },
    },
  })

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      aksi: 'UBAH_PASSWORD_WAJIB',
      detail: 'Admin mengganti password wajib',
    },
  })

  await signOut({ redirectTo: '/login?changed=1' })
}

export async function loginAction(formData: FormData) {
  try {
    await signIn('credentials', {
      email: String(formData.get('email') ?? '').trim().toLowerCase(),
      password: String(formData.get('password') ?? ''),
      totp: String(formData.get('totp') ?? '').trim(),
      redirectTo: '/admin',
    })
  } catch (error) {
    if (error instanceof AuthError) {
      otpLog('login-failed', {
        email: String(formData.get('email') ?? '').trim().toLowerCase(),
        passwordLen: String(formData.get('password') ?? '').length,
        totpLen: String(formData.get('totp') ?? '').trim().length,
      })
      return { error: (await getLang()) === 'en' ? 'Email, password, or OTP code is incorrect.' : 'Email, password, atau kode OTP salah.' }
    }
    throw error
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: '/' })
}

export type ResetOtpResult = { ok?: boolean; error?: string; message?: string }

function otpLog(event: string, data: Record<string, unknown>) {
  console.log(`[otp-diag] ${event} ${JSON.stringify(data)}`)
}

const pendingResetRequests = new Map<string, Promise<ResetOtpResult>>()

export async function requestResetOtpAction(formData: FormData): Promise<ResetOtpResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const lang = await getLang()
  const previous = pendingResetRequests.get(email) ?? Promise.resolve<ResetOtpResult>({})
  const run = previous.catch(() => null).then(() => requestResetOtpInternal(email, lang))
  pendingResetRequests.set(email, run)
  try {
    return await run
  } finally {
    if (pendingResetRequests.get(email) === run) pendingResetRequests.delete(email)
  }
}

async function requestResetOtpInternal(email: string, lang: 'id' | 'en'): Promise<ResetOtpResult> {
  const en = lang === 'en'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    otpLog('req-invalid-email', { email })
    return { error: en ? 'Invalid email format.' : 'Format email tidak valid.' }
  }

  if (!isEmailConfigured()) {
    otpLog('req-not-configured', { email })
    return {
      error: en
        ? 'The password reset feature is not active yet. The site owner needs to configure the Brevo email key on Render.'
        : 'Fitur lupa password belum aktif. Pemilik situs perlu mengatur kunci email Brevo di Render.',
    }
  }

  const requestHeaders = await headers()
  const ip = getClientIp(requestHeaders)

  const ipLimit = await consumeRateLimit(`reset-req-ip:${ip}`, 5, 15 * 60 * 1000)
  if (!ipLimit.allowed) {
    otpLog('req-ip-limit', { email, ip })
    return { error: en ? 'Too many code requests. Please try again in a few minutes.' : 'Terlalu banyak permintaan kode. Coba lagi beberapa menit lagi.' }
  }

  const user = await prisma.user.findFirst({ where: { email, role: 'ADMIN', isActive: true } })
  if (!user) {
    otpLog('req-no-admin', { email })
    return { error: en ? 'This email is not registered as an active admin.' : 'Email tidak terdaftar sebagai admin aktif.' }
  }

  const existing = await prisma.passwordReset.findUnique({ where: { userId: user.id } })
  if (existing && Date.now() - existing.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    otpLog('req-cooldown', { email, createdAt: existing.createdAt.toISOString() })
    return {
      error: en
        ? 'A code was just sent. Wait about 1 minute before requesting another code.'
        : 'Kode baru saja dikirim. Tunggu sekitar 1 menit sebelum meminta kode lagi.',
    }
  }

  const emailLimit = await consumeRateLimit(`reset-req-email:${email}`, 3, 15 * 60 * 1000)
  if (!emailLimit.allowed) {
    otpLog('req-email-limit', { email })
    return {
      error: en
        ? 'Too many code requests for this email. Please try again in a few minutes.'
        : 'Terlalu banyak permintaan kode untuk email ini. Coba lagi beberapa menit lagi.',
    }
  }

  const code = generateResetOtp()
  const now = new Date()
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS)
  const kept = existing
    ? parseOtpList(existing.codeHash, existing.expiresAt.getTime())
        .filter(entry => entry.expiresAt > now.getTime())
        .slice(0, 4)
    : []
  const entries = [{ hash: hashResetOtp(user.id, code), expiresAt: expiresAt.getTime() }, ...kept]
  const storedHashes = serializeOtpList(entries)

  await prisma.passwordReset.upsert({
    where: { userId: user.id },
    update: {
      codeHash: storedHashes,
      expiresAt,
      attempts: 0,
      createdAt: now,
    },
    create: {
      userId: user.id,
      codeHash: storedHashes,
      expiresAt,
      createdAt: now,
    },
  })

  try {
    await sendPasswordResetOtpEmail(user.email, code, lang)
  } catch (error) {
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
    otpLog('req-send-failed', { email, message: error instanceof Error ? error.message : String(error) })
    return { error: en ? 'Failed to send the OTP email. Please try again shortly.' : 'Gagal mengirim email OTP. Coba beberapa saat lagi.' }
  }

  otpLog('req-issued', {
    email,
    userId: user.id,
    codeTail: code.slice(-2),
    hashPrefix: entries[0].hash.slice(0, 16),
    storedCount: entries.length,
    storedPrefixes: entries.map(entry => entry.hash.slice(0, 16)),
    secretPresent: Boolean(process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET),
    issuedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  })

  await prisma.activityLog
    .create({
      data: {
        userId: user.id,
        aksi: 'OTP_RESET_DIMINTA',
        detail: `${user.email} · Kode OTP reset dikirim · IP ${ip}`,
      },
    })
    .catch(() => null)

  return {
    ok: true,
    message: en
      ? `An OTP code has been sent to ${user.email}. Enter the 6-digit code from the latest email; the code is valid for 10 minutes.`
      : `Kode OTP sudah dikirim ke ${user.email}. Masukkan kode 6 digit dari email terbaru; kode berlaku 10 menit.`,
  }
}

export async function resetPasswordOtpAction(formData: FormData): Promise<ResetOtpResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const otpRaw = String(formData.get('otp') ?? '')
  const otp = otpRaw.replace(/\D/g, '')
  const newPassword = String(formData.get('newPassword') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')
  const lang = await getLang()
  const en = lang === 'en'

  if (!/^\d{6}$/.test(otp)) {
    otpLog('verify-invalid-otp', { email, otpRawLen: otpRaw.length, otpDigits: otp.length })
    return { error: en ? 'The OTP code must be 6 digits.' : 'Kode OTP harus 6 digit angka.' }
  }
  const passwordError = validateNewPassword(newPassword, confirmPassword, lang)
  if (passwordError) {
    otpLog('verify-weak-password', { email, reason: passwordError })
    return { error: passwordError }
  }

  const requestHeaders = await headers()
  const ip = getClientIp(requestHeaders)

  const ipLimit = await consumeRateLimit(`reset-verify-ip:${ip}`, 10, 15 * 60 * 1000)
  if (!ipLimit.allowed) {
    otpLog('verify-ip-limit', { email, ip })
    return { error: en ? 'Too many attempts. Please try again in a few minutes.' : 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' }
  }

  const user = await prisma.user.findFirst({ where: { email, role: 'ADMIN', isActive: true } })
  if (!user) {
    otpLog('verify-no-admin', { email, otpLen: otp.length })
    return { error: en ? 'OTP code is incorrect or has expired.' : 'Kode OTP salah atau sudah kedaluwarsa.' }
  }

  const record = await prisma.passwordReset.findUnique({ where: { userId: user.id } })
  if (!record || record.expiresAt.getTime() <= Date.now()) {
    otpLog('verify-expired', {
      email,
      userId: user.id,
      hasRecord: Boolean(record),
      expiresAt: record?.expiresAt.toISOString(),
      attempts: record?.attempts,
      now: new Date().toISOString(),
    })
    if (record) await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
    return { error: en ? 'The OTP code has expired. Request a new code.' : 'Kode OTP sudah kedaluwarsa. Minta kode baru.' }
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    otpLog('verify-attempts-exceeded', { email, attempts: record.attempts })
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
    return { error: en ? 'Too many incorrect attempts. Request a new code.' : 'Terlalu banyak percobaan salah. Minta kode baru.' }
  }

  const entries = parseOtpList(record.codeHash, record.expiresAt.getTime())
  const matched = verifyStoredOtp(user.id, otp, entries)
  otpLog('verify-check', {
    email,
    userId: user.id,
    codeTail: otp.slice(-2),
    enteredHashPrefix: hashResetOtp(user.id, otp).slice(0, 16),
    stored: entries.map(entry => ({
      hashPrefix: entry.hash.slice(0, 16),
      expiresAt: new Date(entry.expiresAt).toISOString(),
      active: entry.expiresAt > Date.now(),
    })),
    attempts: record.attempts,
    matched,
  })
  if (!matched) {
    const attempts = record.attempts + 1
    if (attempts >= OTP_MAX_ATTEMPTS) {
      await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
      return { error: en ? 'Too many incorrect attempts. Request a new code.' : 'Terlalu banyak percobaan salah. Minta kode baru.' }
    }
    await prisma.passwordReset.update({ where: { userId: user.id }, data: { attempts } })
    const remaining = OTP_MAX_ATTEMPTS - attempts
    return {
      error: en
        ? `Incorrect OTP code. Check the 6-digit code from the latest email. Attempts remaining: ${remaining}.`
        : `Kode OTP salah. Periksa lagi kode 6 digit dari email terbaru. Sisa percobaan: ${remaining}.`,
    }
  }

  const passwordHash = await bcrypt.hash(newPassword, 12)
  await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      mustChangePassword: false,
      isActive: true,
      sessionVersion: { increment: 1 },
      totpEnabled: false,
      totpSecret: null,
      totpBackupCodes: null,
      totpLastUsedStep: null,
    },
  })
  await clearLoginFailures(user.email)

  await prisma.activityLog
    .create({
      data: {
        userId: user.id,
        aksi: 'RESET_PASSWORD_OTP',
        detail: `${user.email} · Reset lewat OTP email · OTP 2 langkah dimatikan · IP ${ip}`,
      },
    })
    .catch(() => null)

  otpLog('verify-success', { email, userId: user.id })
  return { ok: true }
}
