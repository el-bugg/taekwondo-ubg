'use server'
import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"

// ===== PENDAFTARAN =====
export async function approveRegistration(id: string) {
  const user = await requireRole('ADMIN')
  const reg = await prisma.registration.findUnique({ where: { id } })
  if (!reg || reg.status !== 'PENDING') return { error: 'Invalid registration' }

  const passwordHash = await bcrypt.hash(reg.nim, 10)

  await prisma.$transaction(async (tx) => {
    await tx.registration.update({ where: { id }, data: { status: 'APPROVED' } })
    await tx.user.create({
      data: {
        nama: reg.nama,
        email: reg.email,
        nim: reg.nim,
        passwordHash,
        role: 'ANGGOTA',
        profile: {
          create: {
            fakultas: reg.fakultas,
            prodi: reg.prodi,
            angkatan: reg.angkatan,
            noWa: reg.noWa,
            sabukSaatIni: reg.sabukSaatIni,
          }
        }
      }
    })
    await tx.activityLog.create({
      data: {
        userId: user.id,
        aksi: 'SETUJUI_PENDAFTARAN',
        detail: `Menyetujui pendaftaran: ${reg.nama} (${reg.nim})`
      }
    })
  })

  revalidatePath('/admin/pendaftaran')
  return { success: true }
}

export async function rejectRegistration(id: string, catatan?: string) {
  const user = await requireRole('ADMIN')
  const reg = await prisma.registration.findUnique({ where: { id } })
  await prisma.registration.update({
    where: { id },
    data: { status: 'REJECTED', catatanAdmin: catatan || null }
  })
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      aksi: 'TOLAK_PENDAFTARAN',
      detail: `Menolak pendaftaran: ${reg?.nama} (${reg?.nim})`
    }
  })
  revalidatePath('/admin/pendaftaran')
  return { success: true }
}

// ===== KELOLA ANGGOTA =====
export async function toggleUserActive(targetUserId: string) {
  const admin = await requireRole('ADMIN')
  const target = await prisma.user.findUnique({ where: { id: targetUserId } })
  if (!target) return { error: 'User tidak ditemukan' }

  const newStatus = !target.isActive
  await prisma.user.update({ where: { id: targetUserId }, data: { isActive: newStatus } })
  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      aksi: newStatus ? 'AKTIFKAN_ANGGOTA' : 'NONAKTIFKAN_ANGGOTA',
      detail: `${newStatus ? 'Mengaktifkan' : 'Menonaktifkan'} akun: ${target.nama}`
    }
  })
  revalidatePath('/admin/anggota')
  return { success: true }
}

export async function changeUserRole(targetUserId: string, newRole: string) {
  const admin = await requireRole('ADMIN')
  const target = await prisma.user.findUnique({ where: { id: targetUserId } })
  if (!target) return { error: 'User tidak ditemukan' }

  await prisma.user.update({ where: { id: targetUserId }, data: { role: newRole } })
  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      aksi: 'UBAH_PERAN',
      detail: `Mengubah peran ${target.nama} dari ${target.role} ke ${newRole}`
    }
  })
  revalidatePath('/admin/anggota')
  return { success: true }
}

import crypto from 'crypto'

export async function resetUserPassword(targetUserId: string) {
  const admin = await requireRole('ADMIN')
  const target = await prisma.user.findUnique({ where: { id: targetUserId } })
  if (!target) return { error: 'User tidak ditemukan' }

  // Hasilkan password acak 8 karakter alphanumeric
  const tempPassword = Math.random().toString(36).slice(-8)
  const passwordHash = await bcrypt.hash(tempPassword, 10)

  await prisma.user.update({
    where: { id: targetUserId },
    data: { passwordHash, mustChangePassword: true }
  })

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      aksi: 'RESET_PASSWORD',
      detail: `Reset password untuk: ${target.nama}`
    }
  })
  revalidatePath('/admin/anggota')
  return { success: true, tempPassword }
}

export async function generateResetToken(targetUserId: string) {
  const admin = await requireRole('ADMIN')
  const target = await prisma.user.findUnique({ where: { id: targetUserId }, include: { profile: true } })
  if (!target) return { error: 'User tidak ditemukan' }

  const token = crypto.randomBytes(32).toString('hex')
  const resetTokenHash = await bcrypt.hash(token, 10)
  const resetTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 jam

  await prisma.user.update({
    where: { id: targetUserId },
    data: { resetTokenHash, resetTokenExpires }
  })

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      aksi: 'BUAT_LINK_RESET',
      detail: `Membuat tautan reset password untuk: ${target.nama}`
    }
  })

  return { success: true, token, noWa: target.profile?.noWa || '' }
}

// ===== IURAN / DUES =====
export async function verifyDuesPayment(paymentId: string) {
  const admin = await requireRole('ADMIN')
  const payment = await prisma.duesPayment.findUnique({
    where: { id: paymentId },
    include: { user: true }
  })
  if (!payment) return { error: 'Pembayaran tidak ditemukan' }

  await prisma.duesPayment.update({
    where: { id: paymentId },
    data: { status: 'LUNAS', diverifikasiOleh: admin.name || admin.id }
  })
  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      aksi: 'VERIFIKASI_IURAN',
      detail: `Memverifikasi iuran: ${payment.user.nama}`
    }
  })
  revalidatePath('/admin/iuran')
  return { success: true }
}

export async function rejectDuesPayment(paymentId: string) {
  const admin = await requireRole('ADMIN')
  const payment = await prisma.duesPayment.findUnique({
    where: { id: paymentId },
    include: { user: true }
  })
  if (!payment) return { error: 'Pembayaran tidak ditemukan' }

  await prisma.duesPayment.update({
    where: { id: paymentId },
    data: { status: 'BELUM' }
  })
  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      aksi: 'TOLAK_IURAN',
      detail: `Menolak bukti bayar iuran: ${payment.user.nama}`
    }
  })
  revalidatePath('/admin/iuran')
  return { success: true }
}
