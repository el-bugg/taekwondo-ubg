import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import bcrypt from 'bcrypt'

const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.INITIAL_ADMIN_PASSWORD
const nama = process.env.INITIAL_ADMIN_NAME?.trim() || 'Admin UKM'

function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

const prisma = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: resolveDatabaseUrl(),
    authToken: process.env.DATABASE_AUTH_TOKEN,
  }),
})

try {
  const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } })
  if (adminCount > 0) {
    console.log('An admin account already exists; INITIAL_ADMIN_* is not required and initial creation is skipped.')
  } else if (!email || !password) {
    console.error('No admin account exists yet. Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD before starting production.')
    process.exitCode = 1
  } else if (password.length < 12) {
    console.error('INITIAL_ADMIN_PASSWORD must be at least 12 characters.')
    process.exitCode = 1
  } else {
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      console.error('The initial admin email already belongs to a non-admin account.')
      process.exitCode = 1
    } else {
      await prisma.user.create({
        data: {
          nama,
          email,
          passwordHash: await bcrypt.hash(password, 12),
          role: 'ADMIN',
          isActive: true,
          mustChangePassword: true,
        },
      })
      console.log('Initial admin account created.')
    }
  }
} finally {
  await prisma.$disconnect()
}
