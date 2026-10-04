'use server'

import { PrismaClient } from "@prisma/client"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

// ===== BERITA =====
export async function createBerita(formData: FormData) {
  const judul = formData.get('judul') as string
  const isi = formData.get('isi') as string
  const kategori = formData.get('kategori') as string
  const status = (formData.get('status') as string) || 'DRAFT'
  const slug = judul.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now()

  await prisma.news.create({
    data: { judul, isi, kategori, slug, status, tanggalTerbit: status === 'PUBLISHED' ? new Date() : null }
  })
  revalidatePath('/admin/konten/berita')
  revalidatePath('/berita')
}

export async function deleteBerita(id: string) {
  await prisma.news.delete({ where: { id } })
  revalidatePath('/admin/konten/berita')
  revalidatePath('/berita')
}

// ===== PRESTASI =====
export async function createPrestasi(formData: FormData) {
  await prisma.achievement.create({
    data: {
      judul: formData.get('judul') as string,
      kejuaraan: formData.get('kejuaraan') as string,
      kategori: formData.get('kategori') as string,
      namaAtlet: formData.get('namaAtlet') as string,
      tahun: parseInt(formData.get('tahun') as string),
    }
  })
  revalidatePath('/admin/konten/prestasi')
  revalidatePath('/prestasi')
}

export async function deletePrestasi(id: string) {
  await prisma.achievement.delete({ where: { id } })
  revalidatePath('/admin/konten/prestasi')
  revalidatePath('/prestasi')
}

// ===== AGENDA =====
export async function createAgenda(formData: FormData) {
  await prisma.event.create({
    data: {
      judul: formData.get('judul') as string,
      deskripsi: formData.get('deskripsi') as string,
      lokasi: formData.get('lokasi') as string,
      kategori: formData.get('kategori') as string,
      tanggal: new Date(formData.get('tanggal') as string),
    }
  })
  revalidatePath('/admin/konten/agenda')
  revalidatePath('/agenda')
}

export async function deleteAgenda(id: string) {
  await prisma.event.delete({ where: { id } })
  revalidatePath('/admin/konten/agenda')
  revalidatePath('/agenda')
}

// ===== JADWAL =====
export async function createJadwal(formData: FormData) {
  await prisma.trainingSchedule.create({
    data: {
      hari: formData.get('hari') as string,
      jamMulai: formData.get('jamMulai') as string,
      jamSelesai: formData.get('jamSelesai') as string,
      lokasi: formData.get('lokasi') as string,
      keterangan: formData.get('keterangan') as string || null,
    }
  })
  revalidatePath('/admin/konten/jadwal')
  revalidatePath('/jadwal')
}

export async function deleteJadwal(id: string) {
  await prisma.trainingSchedule.delete({ where: { id } })
  revalidatePath('/admin/konten/jadwal')
  revalidatePath('/jadwal')
}

// ===== PENGURUS =====
export async function createPengurus(formData: FormData) {
  await prisma.officer.create({
    data: {
      nama: formData.get('nama') as string,
      jabatan: formData.get('jabatan') as string,
      periode: formData.get('periode') as string,
      urutan: parseInt(formData.get('urutan') as string) || 0,
    }
  })
  revalidatePath('/admin/konten/pengurus')
  revalidatePath('/tentang')
}

export async function deletePengurus(id: string) {
  await prisma.officer.delete({ where: { id } })
  revalidatePath('/admin/konten/pengurus')
  revalidatePath('/tentang')
}

// ===== PENGUMUMAN =====
export async function createPengumuman(formData: FormData) {
  await prisma.announcement.create({
    data: {
      judul: formData.get('judul') as string,
      isi: formData.get('isi') as string,
      targetPeran: formData.get('targetPeran') as string,
    }
  })
  revalidatePath('/admin/konten/pengumuman')
  revalidatePath('/anggota/pengumuman')
}

export async function deletePengumuman(id: string) {
  await prisma.announcement.delete({ where: { id } })
  revalidatePath('/admin/konten/pengumuman')
}

// ===== DOKUMEN =====
export async function createDokumen(formData: FormData) {
  await prisma.document.create({
    data: {
      judul: formData.get('judul') as string,
      fileUrl: formData.get('fileUrl') as string,
      kategori: formData.get('kategori') as string,
    }
  })
  revalidatePath('/admin/konten/dokumen')
  revalidatePath('/anggota/dokumen')
}

export async function deleteDokumen(id: string) {
  await prisma.document.delete({ where: { id } })
  revalidatePath('/admin/konten/dokumen')
}
