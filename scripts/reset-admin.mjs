import path from 'node:path'
import { createHmac } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import bcrypt from 'bcryptjs'

const FINGERPRINT_KEY = '_admin_reset_fingerprint'

function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

function fingerprint(email, password) {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || 'local-reset-fingerprint'
  return createHmac('sha256', secret).update(`${email}:${password}`).digest('hex')
}

function logError(message) {
  console.error(`[reset-admin] ${message}`)
}

async function main() {
  const password = process.env.ADMIN_RESET_PASSWORD
  if (!password) return

  if (password.length < 12 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    logError('ADMIN_RESET_PASSWORD minimal 12 karakter dan harus berisi huruf serta angka. Reset dilewati.')
    return
  }

  const resetEmailRaw = process.env.ADMIN_RESET_EMAIL?.trim().toLowerCase() || ''
  if (resetEmailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmailRaw)) {
    logError('ADMIN_RESET_EMAIL tidak valid. Reset dilewati.')
    return
  }

  const prisma = new PrismaClient({
    adapter: new PrismaLibSQL({
      url: resolveDatabaseUrl(),
      authToken: process.env.DATABASE_AUTH_TOKEN,
    }),
  })

  try {
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, orderBy: { createdAt: 'asc' } })
    let target = null
    let nextEmail = ''

    if (resetEmailRaw) {
      const byEmail = await prisma.user.findUnique({ where: { email: resetEmailRaw } })
      if (byEmail) {
        if (byEmail.role !== 'ADMIN') {
          logError('ADMIN_RESET_EMAIL sudah dipakai akun non-admin. Reset dilewati.')
          return
        }
        target = byEmail
        nextEmail = byEmail.email
      } else if (admins.length === 1) {
        target = admins[0]
        nextEmail = resetEmailRaw
      } else {
        logError('Tidak dapat menentukan admin target dari ADMIN_RESET_EMAIL. Reset dilewati.')
        return
      }
    } else if (admins.length === 1) {
      target = admins[0]
      nextEmail = target.email
    } else if (admins.length > 1) {
      logError('Ada lebih dari satu admin. Isi ADMIN_RESET_EMAIL untuk memilih akun. Reset dilewati.')
      return
    } else {
      logError('Tidak ada akun admin untuk direset. Reset dilewati.')
      return
    }

    const marker = fingerprint(nextEmail, password)
    const existingMarker = await prisma.siteSetting.findUnique({ where: { key: FINGERPRINT_KEY } })
    if (existingMarker?.value === marker) {
      console.log('[reset-admin] Reset dengan nilai environment ini sudah pernah diterapkan; dilewati.')
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)
    await prisma.user.update({
      where: { id: target.id },
      data: {
        ...(nextEmail !== target.email ? { email: nextEmail } : {}),
        passwordHash,
        mustChangePassword: true,
        isActive: true,
        sessionVersion: { increment: 1 },
        totpEnabled: false,
        totpSecret: null,
        totpBackupCodes: null,
        totpLastUsedStep: null,
      },
    })

    const emailNote = nextEmail !== target.email ? ` (${target.email} -> ${nextEmail})` : ''
    await prisma.activityLog.create({
      data: {
        userId: target.id,
        aksi: 'RESET_PASSWORD_ADMIN',
        detail: `Reset lewat environment pemilik${emailNote}; OTP dimatikan; wajib ganti password saat login`,
      },
    })

    await prisma.siteSetting.upsert({
      where: { key: FINGERPRINT_KEY },
      update: { value: marker },
      create: { key: FINGERPRINT_KEY, value: marker },
    })

    console.log(`[reset-admin] Password admin ${nextEmail} berhasil direset. Login dengan password baru, ganti password, lalu hapus ADMIN_RESET_PASSWORD dan ADMIN_RESET_EMAIL dari Render Environment.`)
  } finally {
    await prisma.$disconnect()
  }
}

try {
  await main()
} catch (error) {
  logError(`Gagal menerapkan reset: ${error instanceof Error ? error.message : 'kesalahan tidak diketahui'}`)
}
