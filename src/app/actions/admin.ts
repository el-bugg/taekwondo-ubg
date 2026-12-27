'use server'

import prisma from '@/lib/prisma'
import { requireActiveAdmin } from '@/lib/authz'
import { logActivity } from '@/lib/activity'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import {
  generateBackupCodes, generateTotpSecret, hashBackupCode, verifyTotp,
} from '@/lib/totp'

const OTP_BACKUP_COOKIE = 'otp_backup_once'

const MAX_ADMINS = 3
const MIN_PASSWORD_LENGTH = 12

function isStrongPassword(value: string) {
  return value.length >= MIN_PASSWORD_LENGTH && /[A-Za-z]/.test(value) && /[0-9]/.test(value)
}

export async function updateRegistrationStatus(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  const catatan = String(formData.get('catatan') ?? '').trim()

  if (!id || !['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
    redirect('/admin/pendaftaran?error=invalid')
  }

  await prisma.registration.update({
    where: { id },
    data: { status: status as 'PENDING' | 'APPROVED' | 'REJECTED', catatanAdmin: catatan || null },
  })

  await logActivity(admin.id, 'UBAH_STATUS_PENDAFTARAN', `Pendaftaran ${id} menjadi ${status}`)
  revalidatePath('/admin/pendaftaran')
  revalidatePath('/admin')
  redirect('/admin/pendaftaran?ok=status')
}

export async function deleteRegistration(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) redirect('/admin/pendaftaran?error=invalid')

  await prisma.registration.delete({ where: { id } })
  await logActivity(admin.id, 'HAPUS_PENDAFTARAN', `Pendaftaran ${id} dihapus`)
  revalidatePath('/admin/pendaftaran')
  revalidatePath('/admin')
}

export async function markMessageRead(formData: FormData) {
  await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  await prisma.contactMessage.update({ where: { id }, data: { sudahDibaca: true } })
  revalidatePath('/admin/pesan')
  revalidatePath('/admin')
}

export async function markAllMessagesRead() {
  await requireActiveAdmin()
  await prisma.contactMessage.updateMany({ where: { sudahDibaca: false }, data: { sudahDibaca: true } })
  revalidatePath('/admin/pesan')
  revalidatePath('/admin')
}

export async function deleteMessage(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  await prisma.contactMessage.delete({ where: { id } })
  await logActivity(admin.id, 'HAPUS_PESAN', `Pesan ${id} dihapus`)
  revalidatePath('/admin/pesan')
  revalidatePath('/admin')
}

const ALLOWED_SETTINGS = new Set([
  'site_name',
  'site_logo',
  'site_tagline',
  'home_title',
  'home_accent',
  'home_tagline',
  'footer_description',
  'tahun_berdiri',
  'member_count',
  'about_intro',
  'contact_email',
  'contact_address',
  'contact_instagram',
  'maps_url',
  'map_embed_url',
  'wa_channel',
  'treasurer_name_1',
  'treasurer_wa_1',
  'treasurer_name_2',
  'treasurer_wa_2',
  'registration_intro',
  'registration_note',
  'history_text',
  'vision_text',
  'mission_text',
])

export async function saveSettings(formData: FormData) {
  const admin = await requireActiveAdmin()

  const entries = Array.from(formData.entries()).filter(
    ([key, value]) => ALLOWED_SETTINGS.has(key) && typeof value === 'string'
  ) as [string, string][]

  for (const [key, rawValue] of entries) {
    const value = rawValue.trim()
    if (!value) {
      await prisma.siteSetting.deleteMany({ where: { key } })
      continue
    }
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  }

  await logActivity(admin.id, 'UBAH_PENGATURAN', `Memperbarui ${entries.length} pengaturan situs`)
  revalidatePath('/', 'layout')
  redirect('/admin/pengaturan?ok=simpan')
}

export async function createAdmin(formData: FormData) {
  const admin = await requireActiveAdmin()
  const nama = String(formData.get('nama') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!nama || !email || !email.includes('@')) {
    redirect('/admin/pengaturan?error=data')
  }
  if (!isStrongPassword(password)) {
    redirect('/admin/pengaturan?error=password')
  }

  const total = await prisma.user.count()
  if (total >= MAX_ADMINS) {
    redirect('/admin/pengaturan?error=maksimal')
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    redirect('/admin/pengaturan?error=email')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const created = await prisma.user.create({
    data: { nama, email, passwordHash, role: 'ADMIN', mustChangePassword: true },
  })

  await logActivity(admin.id, 'TAMBAH_ADMIN', `Admin ${created.email} ditambahkan`)
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=admin')
}

export async function updateOwnAdminProfile(formData: FormData) {
  const admin = await requireActiveAdmin()
  const nama = String(formData.get('nama') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()

  if (!nama || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect('/admin/pengaturan?error=data')
  }

  const current = await prisma.user.findUnique({ where: { id: admin.id } })
  if (!current) redirect('/admin/pengaturan?error=data')

  if (email !== current.email) {
    const taken = await prisma.user.findUnique({ where: { email } })
    if (taken && taken.id !== current.id) {
      redirect('/admin/pengaturan?error=email')
    }
  }

  await prisma.user.update({
    where: { id: current.id },
    data: { nama, email },
  })

  await logActivity(admin.id, 'UBAH_AKUN_ADMIN', `${current.email} -> ${email}`)
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=akun')
}

export async function resetAdminPassword(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  const password = String(formData.get('password') ?? '')

  if (!id || !isStrongPassword(password)) {
    redirect('/admin/pengaturan?error=password')
  }

  const target = await prisma.user.findUnique({ where: { id } })
  if (!target) redirect('/admin/pengaturan?error=data')

  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.update({
    where: { id },
    data: {
      passwordHash,
      mustChangePassword: true,
      sessionVersion: { increment: 1 },
    },
  })

  await logActivity(admin.id, 'RESET_PASSWORD_ADMIN', `Password admin ${target.email} direset`)
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=reset')
}

export async function toggleAdminActive(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) redirect('/admin/pengaturan?error=data')
  if (id === admin.id) redirect('/admin/pengaturan?error=sendiri')

  const target = await prisma.user.findUnique({ where: { id } })
  if (!target) redirect('/admin/pengaturan?error=data')

  if (target.isActive) {
    const activeCount = await prisma.user.count({ where: { isActive: true } })
    if (activeCount <= 1) redirect('/admin/pengaturan?error=terakhir')
  }

  await prisma.user.update({
    where: { id },
    data: { isActive: !target.isActive, sessionVersion: { increment: 1 } },
  })

  await logActivity(admin.id, 'UBAH_STATUS_ADMIN', `Admin ${target.email} ${target.isActive ? 'dinonaktifkan' : 'diaktifkan'}`)
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=status')
}

export async function deleteAdmin(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id || id === admin.id) redirect('/admin/pengaturan?error=sendiri')

  const target = await prisma.user.findUnique({ where: { id } })
  if (!target) redirect('/admin/pengaturan?error=data')

  await prisma.user.delete({ where: { id } })
  await logActivity(admin.id, 'HAPUS_ADMIN', `Admin ${target.email} dihapus`)
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=hapus')
}

export async function saveSchedule(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  const hari = String(formData.get('hari') ?? '').trim()
  const jamMulai = String(formData.get('jamMulai') ?? '').trim()
  const jamSelesai = String(formData.get('jamSelesai') ?? '').trim()
  const lokasi = String(formData.get('lokasi') ?? '').trim()
  const keterangan = String(formData.get('keterangan') ?? '').trim()

  if (!hari || !jamMulai || !jamSelesai || !lokasi) {
    redirect('/admin/konten/jadwal?error=data')
  }

  if (id) {
    await prisma.trainingSchedule.update({
      where: { id },
      data: { hari, jamMulai, jamSelesai, lokasi, keterangan: keterangan || null },
    })
  } else {
    await prisma.trainingSchedule.create({
      data: { hari, jamMulai, jamSelesai, lokasi, keterangan: keterangan || null },
    })
  }

  await logActivity(admin.id, 'SIMPAN_JADWAL', `${hari} ${jamMulai}-${jamSelesai}`)
  revalidatePath('/jadwal')
  revalidatePath('/admin/konten/jadwal')
  redirect('/admin/konten/jadwal?ok=simpan')
}

export async function deleteSchedule(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  await prisma.trainingSchedule.delete({ where: { id } })
  await logActivity(admin.id, 'HAPUS_JADWAL', `Jadwal ${id} dihapus`)
  revalidatePath('/jadwal')
  revalidatePath('/admin/konten/jadwal')
}

export async function beginTotpSetup() {
  const admin = await requireActiveAdmin()
  const current = await prisma.user.findUnique({ where: { id: admin.id }, select: { totpEnabled: true } })
  if (!current) redirect('/admin/pengaturan?error=data')
  if (current.totpEnabled) redirect('/admin/pengaturan?error=otp_aktif#otp')

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      totpSecret: generateTotpSecret(),
      totpEnabled: false,
      totpBackupCodes: null,
      totpLastUsedStep: null,
    },
  })
  await logActivity(admin.id, 'MULAI_OTP', 'Membuat kunci OTP baru (belum aktif)')
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?otp=scan#otp')
}

export async function confirmTotpSetup(formData: FormData) {
  const admin = await requireActiveAdmin()
  const code = String(formData.get('code') ?? '').trim().replace(/\s+/g, '')
  const current = await prisma.user.findUnique({ where: { id: admin.id } })
  if (!current) redirect('/admin/pengaturan?error=data')
  if (current.totpEnabled) redirect('/admin/pengaturan?error=otp_aktif#otp')
  if (!current.totpSecret) redirect('/admin/pengaturan?otp=scan#otp')

  if (!/^\d{6}$/.test(code)) redirect('/admin/pengaturan?error=otp#otp')
  const match = verifyTotp(current.totpSecret, code)
  if (!match) redirect('/admin/pengaturan?error=otp#otp')

  const backupCodes = generateBackupCodes()
  await prisma.user.update({
    where: { id: admin.id },
    data: {
      totpEnabled: true,
      totpBackupCodes: JSON.stringify(backupCodes.map(hashBackupCode)),
      totpLastUsedStep: match.step,
    },
  })

  const cookieStore = await cookies()
  cookieStore.set(OTP_BACKUP_COOKIE, JSON.stringify(backupCodes), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin/pengaturan',
    maxAge: 15 * 60,
  })

  await logActivity(admin.id, 'AKTIFKAN_OTP', 'Kunci 2 langkah (OTP) diaktifkan; 8 kode cadangan dibuat')
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=otp#otp')
}

export async function dismissOtpBackupCodes() {
  await requireActiveAdmin()
  const cookieStore = await cookies()
  cookieStore.set(OTP_BACKUP_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin/pengaturan',
    maxAge: 0,
  })
  redirect('/admin/pengaturan?ok=otp_saved#otp')
}

export async function disableTotp(formData: FormData) {
  const admin = await requireActiveAdmin()
  const password = String(formData.get('password') ?? '')
  const current = await prisma.user.findUnique({ where: { id: admin.id } })
  if (!current) redirect('/admin/pengaturan?error=data')

  const valid = await bcrypt.compare(password, current.passwordHash)
  if (!valid) redirect('/admin/pengaturan?error=otp_password#otp')

  await prisma.user.update({
    where: { id: admin.id },
    data: { totpEnabled: false, totpSecret: null, totpBackupCodes: null, totpLastUsedStep: null },
  })
  await logActivity(admin.id, 'MATIKAN_OTP', 'Kunci 2 langkah (OTP) dimatikan')
  revalidatePath('/admin/pengaturan')
  redirect('/admin/pengaturan?ok=otp_off#otp')
}

export async function updateMember(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '').trim()
  const nama = String(formData.get('nama') ?? '').trim().replace(/\s+/g, ' ')
  const nim = String(formData.get('nim') ?? '').trim()
  const prodi = String(formData.get('prodi') ?? '').trim().replace(/\s+/g, ' ')
  const angkatan = String(formData.get('angkatan') ?? '').trim()
  const kontak = String(formData.get('kontak') ?? '').trim()

  if (!id) redirect('/admin/konten/anggota?error=invalid')

  const valid =
    nama.length >= 2 && nama.length <= 150 &&
    (nim === '' || /^[A-Za-z0-9]{8,20}$/.test(nim)) &&
    prodi.length <= 100 &&
    (angkatan === '' || /^\d{4}$/.test(angkatan)) &&
    kontak.length <= 40

  if (!valid) redirect(`/admin/konten/anggota/${id}?error=validasi`)

  const existing = await prisma.member.findUnique({ where: { id }, select: { id: true } })
  if (!existing) redirect('/admin/konten/anggota?error=invalid')

  if (nim) {
    const duplicate = await prisma.member.findFirst({
      where: { nim, id: { not: id } },
      select: { id: true },
    })
    if (duplicate) redirect(`/admin/konten/anggota/${id}?error=nim`)
  }

  await prisma.member.update({
    where: { id },
    data: {
      nama,
      nim: nim || null,
      prodi: prodi || null,
      angkatan: angkatan || null,
      kontak: kontak || null,
    },
  })

  await logActivity(admin.id, 'UBAH_ANGGOTA', `Data anggota ${nama} diperbarui`)
  revalidatePath('/admin/konten/anggota')
  revalidatePath(`/admin/konten/anggota/${id}`)
  revalidatePath('/')
  revalidatePath('/admin')
  redirect(`/admin/konten/anggota/${id}?ok=1`)
}
