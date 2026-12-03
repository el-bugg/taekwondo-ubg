'use server'
import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { revalidatePath } from "next/cache"
import { saveImageUpload, saveMultipleImageUploads, saveMultipleVideoUploads, saveDocUpload } from '@/lib/storage'

// ===== BERITA =====
export async function createBerita(formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  const isi = formData.get('isi') as string
  const kategori = formData.get('kategori') as string
  const status = (formData.get('status') as string) || 'DRAFT'
  const slug = judul.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now()

  await prisma.news.create({
    data: { judul, isi, kategori, slug, status, tanggalTerbit: status === 'PUBLISHED' ? new Date() : null }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_BERITA', detail: judul } })
  revalidatePath('/admin/konten/berita')
  revalidatePath('/berita')
  revalidatePath('/')
}

export async function updateBerita(id: string, formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  const isi = formData.get('isi') as string
  const kategori = formData.get('kategori') as string
  const status = (formData.get('status') as string) || 'DRAFT'

  await prisma.news.update({
    where: { id },
    data: { judul, isi, kategori, status, tanggalTerbit: status === 'PUBLISHED' ? new Date() : null }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'EDIT_BERITA', detail: judul } })
  revalidatePath('/admin/konten/berita')
  revalidatePath('/berita')
  revalidatePath('/')
}

export async function deleteBerita(id: string) {
  const user = await requireRole('ADMIN')
  const item = await prisma.news.findUnique({ where: { id } })
  await prisma.news.delete({ where: { id } })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'HAPUS_BERITA', detail: item?.judul } })
  revalidatePath('/admin/konten/berita')
  revalidatePath('/berita')
  revalidatePath('/')
}

// ===== PRESTASI =====
export async function createPrestasi(formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string

  let fotoUrl: string | null = null
  const fotoFile = formData.get('foto') as File | null
  if (fotoFile && fotoFile.size > 0) {
    fotoUrl = await saveImageUpload(fotoFile)
  }

  await prisma.achievement.create({
    data: {
      judul,
      kejuaraan: formData.get('kejuaraan') as string,
      kategori: formData.get('kategori') as string,
      namaAtlet: formData.get('namaAtlet') as string,
      tahun: parseInt(formData.get('tahun') as string),
      fotoUrl,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_PRESTASI', detail: judul } })
  revalidatePath('/admin/konten/prestasi')
  revalidatePath('/prestasi')
}

export async function updatePrestasi(id: string, formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string

  const existing = await prisma.achievement.findUnique({ where: { id } })
  let fotoUrl = existing?.fotoUrl ?? null
  const fotoFile = formData.get('foto') as File | null
  if (fotoFile && fotoFile.size > 0) {
    fotoUrl = await saveImageUpload(fotoFile)
  }

  await prisma.achievement.update({
    where: { id },
    data: {
      judul,
      kejuaraan: formData.get('kejuaraan') as string,
      kategori: formData.get('kategori') as string,
      namaAtlet: formData.get('namaAtlet') as string,
      tahun: parseInt(formData.get('tahun') as string),
      fotoUrl,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'EDIT_PRESTASI', detail: judul } })
  revalidatePath('/admin/konten/prestasi')
  revalidatePath('/prestasi')
}

export async function deletePrestasi(id: string) {
  const user = await requireRole('ADMIN')
  const item = await prisma.achievement.findUnique({ where: { id } })
  await prisma.achievement.delete({ where: { id } })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'HAPUS_PRESTASI', detail: item?.judul } })
  revalidatePath('/admin/konten/prestasi')
  revalidatePath('/prestasi')
}

// ===== AGENDA =====
export async function createAgenda(formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  await prisma.event.create({
    data: {
      judul,
      deskripsi: formData.get('deskripsi') as string,
      lokasi: formData.get('lokasi') as string,
      kategori: formData.get('kategori') as string,
      tanggal: new Date(formData.get('tanggal') as string),
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_AGENDA', detail: judul } })
  revalidatePath('/admin/konten/agenda')
  revalidatePath('/')
  revalidatePath('/agenda')
}

export async function updateAgenda(id: string, formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  await prisma.event.update({
    where: { id },
    data: {
      judul,
      deskripsi: formData.get('deskripsi') as string,
      lokasi: formData.get('lokasi') as string,
      kategori: formData.get('kategori') as string,
      tanggal: new Date(formData.get('tanggal') as string),
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'EDIT_AGENDA', detail: judul } })
  revalidatePath('/admin/konten/agenda')
  revalidatePath('/')
  revalidatePath('/agenda')
}

export async function deleteAgenda(id: string) {
  const user = await requireRole('ADMIN')
  const item = await prisma.event.findUnique({ where: { id } })
  await prisma.event.delete({ where: { id } })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'HAPUS_AGENDA', detail: item?.judul } })
  revalidatePath('/admin/konten/agenda')
  revalidatePath('/')
  revalidatePath('/agenda')
}

// ===== JADWAL =====
export async function createJadwal(formData: FormData) {
  await requireRole('ADMIN')
  await prisma.trainingSchedule.create({
    data: {
      hari: formData.get('hari') as string,
      jamMulai: formData.get('jamMulai') as string,
      jamSelesai: formData.get('jamSelesai') as string,
      lokasi: formData.get('lokasi') as string,
      keterangan: (formData.get('keterangan') as string) || null,
    }
  })
  revalidatePath('/admin/konten/jadwal')
  revalidatePath('/jadwal')
}

export async function updateJadwal(id: string, formData: FormData) {
  await requireRole('ADMIN')
  await prisma.trainingSchedule.update({
    where: { id },
    data: {
      hari: formData.get('hari') as string,
      jamMulai: formData.get('jamMulai') as string,
      jamSelesai: formData.get('jamSelesai') as string,
      lokasi: formData.get('lokasi') as string,
      keterangan: (formData.get('keterangan') as string) || null,
    }
  })
  revalidatePath('/admin/konten/jadwal')
  revalidatePath('/jadwal')
}

export async function deleteJadwal(id: string) {
  await requireRole('ADMIN')
  await prisma.trainingSchedule.delete({ where: { id } })
  revalidatePath('/admin/konten/jadwal')
  revalidatePath('/jadwal')
}

// ===== PENGURUS =====
export async function createPengurus(formData: FormData) {
  await requireRole('ADMIN')

  let fotoUrl: string | null = null
  const fotoFile = formData.get('foto') as File | null
  if (fotoFile && fotoFile.size > 0) {
    fotoUrl = await saveImageUpload(fotoFile)
  }

  const parentId = (formData.get('parentId') as string) || null

  await prisma.officer.create({
    data: {
      nama: formData.get('nama') as string,
      jabatan: formData.get('jabatan') as string,
      periode: formData.get('periode') as string,
      urutan: parseInt(formData.get('urutan') as string) || 0,
      fotoUrl,
      parentId,
    }
  })
  revalidatePath('/admin/konten/pengurus')
  revalidatePath('/tentang')
}

export async function updatePengurus(id: string, formData: FormData) {
  await requireRole('ADMIN')

  const existing = await prisma.officer.findUnique({ where: { id } })
  let fotoUrl = existing?.fotoUrl ?? null
  const fotoFile = formData.get('foto') as File | null
  if (fotoFile && fotoFile.size > 0) {
    fotoUrl = await saveImageUpload(fotoFile)
  }

  const parentId = (formData.get('parentId') as string) || null

  await prisma.officer.update({
    where: { id },
    data: {
      nama: formData.get('nama') as string,
      jabatan: formData.get('jabatan') as string,
      periode: formData.get('periode') as string,
      urutan: parseInt(formData.get('urutan') as string) || 0,
      fotoUrl,
      parentId,
    }
  })
  revalidatePath('/admin/konten/pengurus')
  revalidatePath('/tentang')
}

export async function deletePengurus(id: string) {
  await requireRole('ADMIN')
  // Nullify children's parentId before deletion
  await prisma.officer.updateMany({
    where: { parentId: id },
    data: { parentId: null }
  })
  await prisma.officer.delete({ where: { id } })
  revalidatePath('/admin/konten/pengurus')
  revalidatePath('/tentang')
}

// ===== PENGUMUMAN =====
export async function createPengumuman(formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  await prisma.announcement.create({
    data: {
      judul,
      isi: formData.get('isi') as string,
      targetPeran: formData.get('targetPeran') as string,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_PENGUMUMAN', detail: judul } })
  revalidatePath('/admin/konten/pengumuman')
  revalidatePath('/anggota/pengumuman')
}

export async function updatePengumuman(id: string, formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  await prisma.announcement.update({
    where: { id },
    data: {
      judul,
      isi: formData.get('isi') as string,
      targetPeran: formData.get('targetPeran') as string,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'EDIT_PENGUMUMAN', detail: judul } })
  revalidatePath('/admin/konten/pengumuman')
  revalidatePath('/anggota/pengumuman')
}

export async function deletePengumuman(id: string) {
  const user = await requireRole('ADMIN')
  const item = await prisma.announcement.findUnique({ where: { id } })
  await prisma.announcement.delete({ where: { id } })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'HAPUS_PENGUMUMAN', detail: item?.judul } })
  revalidatePath('/admin/konten/pengumuman')
  revalidatePath('/anggota/pengumuman')
}

// ===== DOKUMEN (upload file dari perangkat) =====
export async function createDokumen(formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string

  const file = formData.get('file') as File | null
  if (!file || file.size === 0) {
    throw new Error('File dokumen wajib diunggah.')
  }
  const fileUrl = await saveDocUpload(file)

  await prisma.document.create({
    data: {
      judul,
      fileUrl,
      kategori: formData.get('kategori') as string,
      keterangan: (formData.get('keterangan') as string) || null,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_DOKUMEN', detail: judul } })
  revalidatePath('/admin/konten/dokumen')
  revalidatePath('/anggota/dokumen')
}

export async function updateDokumen(id: string, formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string

  const existing = await prisma.document.findUnique({ where: { id } })
  let fileUrl = existing?.fileUrl ?? ''

  const file = formData.get('file') as File | null
  if (file && file.size > 0) {
    fileUrl = await saveDocUpload(file)
  }

  await prisma.document.update({
    where: { id },
    data: {
      judul,
      fileUrl,
      kategori: formData.get('kategori') as string,
      keterangan: (formData.get('keterangan') as string) || null,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'EDIT_DOKUMEN', detail: judul } })
  revalidatePath('/admin/konten/dokumen')
  revalidatePath('/anggota/dokumen')
}

export async function deleteDokumen(id: string) {
  const user = await requireRole('ADMIN')
  const item = await prisma.document.findUnique({ where: { id } })
  await prisma.document.delete({ where: { id } })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'HAPUS_DOKUMEN', detail: item?.judul } })
  revalidatePath('/admin/konten/dokumen')
  revalidatePath('/anggota/dokumen')
}

// ===== MATERI =====
export async function createMateri(formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  await prisma.material.create({
    data: {
      judul,
      kategori: formData.get('kategori') as string,
      tingkatSabuk: formData.get('tingkatSabuk') as string,
      tipe: formData.get('tipe') as string,
      url: formData.get('url') as string,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_MATERI', detail: judul } })
  revalidatePath('/admin/konten/materi')
  revalidatePath('/anggota/materi')
}

export async function updateMateri(id: string, formData: FormData) {
  const user = await requireRole('ADMIN')
  const judul = formData.get('judul') as string
  await prisma.material.update({
    where: { id },
    data: {
      judul,
      kategori: formData.get('kategori') as string,
      tingkatSabuk: formData.get('tingkatSabuk') as string,
      tipe: formData.get('tipe') as string,
      url: formData.get('url') as string,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'EDIT_MATERI', detail: judul } })
  revalidatePath('/admin/konten/materi')
  revalidatePath('/anggota/materi')
}

export async function deleteMateri(id: string) {
  const user = await requireRole('ADMIN')
  const item = await prisma.material.findUnique({ where: { id } })
  await prisma.material.delete({ where: { id } })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'HAPUS_MATERI', detail: item?.judul } })
  revalidatePath('/admin/konten/materi')
  revalidatePath('/anggota/materi')
}

// ===== GALERI (upload foto dari perangkat, banyak sekaligus) =====
export async function createGaleriAlbum(formData: FormData) {
  const user = await requireRole('ADMIN')
  const nama = formData.get('nama') as string
  await prisma.galleryAlbum.create({
    data: {
      nama,
      deskripsi: (formData.get('deskripsi') as string) || null,
    }
  })
  await prisma.activityLog.create({ data: { userId: user.id, aksi: 'BUAT_ALBUM_GALERI', detail: nama } })
  revalidatePath('/admin/konten/galeri')
  revalidatePath('/galeri')
}

export async function updateGaleriAlbum(id: string, formData: FormData) {
  await requireRole('ADMIN')
  await prisma.galleryAlbum.update({
    where: { id },
    data: {
      nama: formData.get('nama') as string,
      deskripsi: (formData.get('deskripsi') as string) || null,
    }
  })
  revalidatePath('/admin/konten/galeri')
  revalidatePath('/galeri')
}

export async function deleteGaleriAlbum(id: string) {
  await requireRole('ADMIN')
  await prisma.galleryItem.deleteMany({ where: { albumId: id } })
  await prisma.galleryAlbum.delete({ where: { id } })
  revalidatePath('/admin/konten/galeri')
  revalidatePath('/galeri')
}

export async function uploadGaleriItems(formData: FormData) {
  await requireRole('ADMIN')
  const albumId = formData.get('albumId') as string
  const caption = (formData.get('caption') as string) || null

  // Ambil semua file yang dikirim (multiple)
  const files = formData.getAll('fotos') as File[]
  const validFiles = files.filter(f => f && f.size > 0)

  if (validFiles.length === 0) {
    throw new Error('Tidak ada file yang dipilih.')
  }

  const urls = await saveMultipleImageUploads(validFiles)

  for (const fotoUrl of urls) {
    await prisma.galleryItem.create({
      data: { albumId, fotoUrl, caption }
    })
  }

  revalidatePath('/admin/konten/galeri')
  revalidatePath('/galeri')
}

export async function uploadGaleriVideos(formData: FormData) {
  await requireRole('ADMIN')
  const albumId = formData.get('albumId') as string
  const caption = (formData.get('caption') as string) || null

  const files = (formData.getAll('videos') as File[]).filter(f => f && f.size > 0)
  if (files.length === 0) {
    throw new Error('Tidak ada video yang dipilih.')
  }

  const urls = await saveMultipleVideoUploads(files)

  for (const videoUrl of urls) {
    await prisma.galleryItem.create({
      data: { albumId, videoUrl, caption }
    })
  }

  revalidatePath('/admin/konten/galeri')
  revalidatePath('/galeri')
}

export async function deleteGaleriItem(id: string) {
  await requireRole('ADMIN')
  await prisma.galleryItem.delete({ where: { id } })
  revalidatePath('/admin/konten/galeri')
  revalidatePath('/galeri')
}

// ===== SITE SETTINGS =====
export async function updateSiteSetting(key: string, value: string) {
  await requireRole('ADMIN')
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value }
  })
  revalidatePath('/')
  revalidatePath('/admin/pengaturan')
}
