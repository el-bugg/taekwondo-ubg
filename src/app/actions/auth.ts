'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import bcrypt from 'bcryptjs'
import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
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
      return { error: 'Email, password, atau kode OTP salah.' }
    }
    throw error
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: '/' })
}

export type ResetOtpResult = { ok?: boolean; error?: string; message?: string }

const pendingResetRequests = new Map<string, Promise<ResetOtpResult>>()

export async function requestResetOtpAction(formData: FormData): Promise<ResetOtpResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const previous = pendingResetRequests.get(email) ?? Promise.resolve<ResetOtpResult>({})
  const run = previous.catch(() => null).then(() => requestResetOtpInternal(email))
  pendingResetRequests.set(email, run)
  try {
    return await run
  } finally {
    if (pendingResetRequests.get(email) === run) pendingResetRequests.delete(email)
  }
}

async function requestResetOtpInternal(email: string): Promise<ResetOtpResult> {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Format email tidak valid.' }
  }

  if (!isEmailConfigured()) {
    return { error: 'Fitur lupa password belum aktif. Pemilik situs perlu mengatur kunci email Brevo di Render.' }
  }

  const requestHeaders = await headers()
  const ip = getClientIp(requestHeaders)

  const ipLimit = await consumeRateLimit(`reset-req-ip:${ip}`, 5, 15 * 60 * 1000)
  if (!ipLimit.allowed) {
    return { error: 'Terlalu banyak permintaan kode. Coba lagi beberapa menit lagi.' }
  }

  const user = await prisma.user.findFirst({ where: { email, role: 'ADMIN', isActive: true } })
  if (!user) {
    return { error: 'Email tidak terdaftar sebagai admin aktif.' }
  }

  const existing = await prisma.passwordReset.findUnique({ where: { userId: user.id } })
  if (existing && Date.now() - existing.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    return { error: 'Kode baru saja dikirim. Tunggu sekitar 1 menit sebelum meminta kode lagi.' }
  }

  const emailLimit = await consumeRateLimit(`reset-req-email:${email}`, 3, 15 * 60 * 1000)
  if (!emailLimit.allowed) {
    return { error: 'Terlalu banyak permintaan kode untuk email ini. Coba lagi beberapa menit lagi.' }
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
    await sendPasswordResetOtpEmail(user.email, code)
  } catch {
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
    return { error: 'Gagal mengirim email OTP. Coba beberapa saat lagi.' }
  }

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
    message: `Kode OTP sudah dikirim ke ${user.email}. Masukkan kode 6 digit dari email terbaru; kode berlaku 10 menit.`,
  }
}

export async function resetPasswordOtpAction(formData: FormData): Promise<ResetOtpResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const otp = String(formData.get('otp') ?? '').trim()
  const newPassword = String(formData.get('newPassword') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (!/^\d{6}$/.test(otp)) {
    return { error: 'Kode OTP harus 6 digit angka.' }
  }
  const passwordError = validateNewPassword(newPassword, confirmPassword)
  if (passwordError) {
    return { error: passwordError }
  }

  const requestHeaders = await headers()
  const ip = getClientIp(requestHeaders)

  const ipLimit = await consumeRateLimit(`reset-verify-ip:${ip}`, 10, 15 * 60 * 1000)
  if (!ipLimit.allowed) {
    return { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' }
  }

  const user = await prisma.user.findFirst({ where: { email, role: 'ADMIN', isActive: true } })
  if (!user) {
    return { error: 'Kode OTP salah atau sudah kedaluwarsa.' }
  }

  const record = await prisma.passwordReset.findUnique({ where: { userId: user.id } })
  if (!record || record.expiresAt.getTime() <= Date.now()) {
    if (record) await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
    return { error: 'Kode OTP sudah kedaluwarsa. Minta kode baru.' }
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
    return { error: 'Terlalu banyak percobaan salah. Minta kode baru.' }
  }

  const entries = parseOtpList(record.codeHash, record.expiresAt.getTime())
  if (!verifyStoredOtp(user.id, otp, entries)) {
    const attempts = record.attempts + 1
    if (attempts >= OTP_MAX_ATTEMPTS) {
      await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
      return { error: 'Terlalu banyak percobaan salah. Minta kode baru.' }
    }
    await prisma.passwordReset.update({ where: { userId: user.id }, data: { attempts } })
    const remaining = OTP_MAX_ATTEMPTS - attempts
    return { error: `Kode OTP salah. Periksa lagi kode 6 digit dari email terbaru. Sisa percobaan: ${remaining}.` }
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

  return { ok: true }
}
