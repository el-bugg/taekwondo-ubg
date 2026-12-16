import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import bcrypt from 'bcrypt'

const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.INITIAL_ADMIN_PASSWORD
const nama = process.env.INITIAL_ADMIN_NAME?.trim() || 'Admin UKM'

if (!email || !password) {
  console.error('Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD before starting production.')
  process.exit(1)
}
if (password.length < 12) {
  console.error('INITIAL_ADMIN_PASSWORD must be at least 12 characters.')
  process.exit(1)
}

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
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    if (existing.role !== 'ADMIN') throw new Error('The initial admin email already belongs to a non-admin account.')
    console.log('Initial admin already exists; no account changes made.')
  } else if ((await prisma.user.count({ where: { role: 'ADMIN' } })) > 0) {
    console.log('An admin account already exists; skipping initial admin creation.')
  } else {
    await prisma.user.create({ data: { nama, email, passwordHash: await bcrypt.hash(password, 12), role: 'ADMIN', isActive: true, mustChangePassword: true } })
    console.log('Initial admin account created.')
  }
} finally {
  await prisma.$disconnect()
}
