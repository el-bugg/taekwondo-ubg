'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import bcrypt from 'bcryptjs'
import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { redirect } from 'next/navigation'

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
