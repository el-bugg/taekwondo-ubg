'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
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
