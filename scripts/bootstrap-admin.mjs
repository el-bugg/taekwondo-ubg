import { PrismaClient } from '@prisma/client'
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

const prisma = new PrismaClient()
try {
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    if (existing.role !== 'ADMIN') throw new Error('The initial admin email already belongs to a non-admin account.')
    console.log('Initial admin already exists; no account changes made.')
  } else {
    await prisma.user.create({ data: { nama, email, passwordHash: await bcrypt.hash(password, 12), role: 'ADMIN', isActive: true, mustChangePassword: true } })
    console.log('Initial admin account created.')
  }
} finally {
  await prisma.$disconnect()
}
