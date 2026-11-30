'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import bcrypt from 'bcryptjs'
import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { redirect } from 'next/navigation'

export async function gantiPasswordAction(formData: FormData) {
  const user = await requireRole('ANGGOTA', 'PELATIH', 'ADMIN')

  const newPassword = formData.get('newPassword') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (!newPassword || newPassword !== confirmPassword) {
    throw new Error('Password baru tidak cocok.')
  }

  if (newPassword.length < 6) {
    throw new Error('Password terlalu pendek.')
  }

  const passwordHash = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, mustChangePassword: false }
  })

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      aksi: 'UBAH_PASSWORD_WAJIB',
      detail: `Mereset ulang password wajib`
    }
  })

  // Setelah ganti password, redirect ke '/'
  redirect('/')
}

export async function loginAction(formData: FormData) {
  try {
    await signIn('credentials', Object.fromEntries(formData))
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'Email/NIM atau password salah.' }
        default:
          return { error: 'Terjadi kesalahan sistem.' }
      }
    }
    throw error
  }
}

export async function logoutAction() {
  await signOut()
}

export async function resetPasswordWithToken(token: string, newPassword: string) {
  if (newPassword.length < 6) {
    return { error: 'Password harus minimal 6 karakter.' }
  }

  const users = await prisma.user.findMany({
    where: { resetTokenHash: { not: null }, resetTokenExpires: { gt: new Date() } }
  });

  let matchedUser = null;
  for (const user of users) {
    if (user.resetTokenHash && await bcrypt.compare(token, user.resetTokenHash)) {
      matchedUser = user;
      break;
    }
  }

  if (!matchedUser) {
    return { error: 'Tautan reset password tidak valid atau sudah kedaluwarsa.' }
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: matchedUser.id },
    data: {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpires: null,
      mustChangePassword: false
    }
  });

  await prisma.activityLog.create({
    data: {
      userId: matchedUser.id,
      aksi: 'RESET_PASSWORD_MANDIRI',
      detail: 'Mereset password melalui tautan WhatsApp'
    }
  });

  return { success: true }
}
