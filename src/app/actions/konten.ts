'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { logActivity } from '@/lib/activity'
import { saveDocUpload, saveImageUpload, saveVideoUpload, deleteUpload } from '@/lib/storage'
import { uniqueSlug } from '@/lib/slug'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function cleanupUpload(url: string | null | undefined) {
  if (!url?.startsWith('/api/uploads/')) return
  const stillUsed =
    (await prisma.galleryItem.count({ where: { OR: [{ fotoUrl: url }, { videoUrl: url }] } })) +
    (await prisma.news.count({ where: { gambarUrl: url } })) +
    (await prisma.officer.count({ where: { fotoUrl: url } })) +
    (await prisma.achievement.count({ where: { fotoUrl: url } })) +
    (await prisma.event.count({ where: { posterUrl: url } })) +
    (await prisma.letterTemplate.count({ where: { fileUrl: url } }))
  if (stillUsed === 0) await deleteUpload(url)
}

export async function saveNews(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  const judul = String(formData.get('judul') ?? '').trim()
  const isi = String(formData.get('isi') ?? '').trim()
  const kategori = String(formData.get('kategori') ?? 'Umum').trim() || 'Umum'
  const sumberNama = String(formData.get('sumberNama') ?? '').trim()
  const sumberUrl = String(formData.get('sumberUrl') ?? '').trim()
  const status = String(formData.get('status') ?? 'DRAFT') === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT'
  const tanggalTerbitRaw = String(formData.get('tanggalTerbit') ?? '').trim()
  const gambar = formData.get('gambar')

  if (!judul || !isi) {
    redirect('/admin/konten/berita?error=data')
  }

  if (sumberUrl && !/^https?:\/\//i.test(sumberUrl)) {
    redirect('/admin/konten/berita?error=sumber')
  }

  let gambarUrl: string | undefined
  if (gambar instanceof File && gambar.size > 0) {
    const stored = await saveImageUpload(gambar, { isPublic: true })
    gambarUrl = stored.url
  }

  const tanggalTerbit = tanggalTerbitRaw ? new Date(tanggalTerbitRaw) : status === 'PUBLISHED' ? new Date() : null

  if (id) {
    const current = await prisma.news.findUnique({ where: { id } })
    if (!current) redirect('/admin/konten/berita?error=data')

    let slug = current.slug
    if (current.judul !== judul) {
      slug = await uniqueSlug(judul, async s => (await prisma.news.count({ where: { slug: s, NOT: { id } } })) > 0)
    }

    await prisma.news.update({
      where: { id },
      data: {
        judul,
        slug,
        isi,
        kategori,
        sumberNama: sumberNama || null,
        sumberUrl: sumberUrl || null,
        status,
        tanggalTerbit,
        ...(gambarUrl ? { gambarUrl } : {}),
      },
    })
    if (gambarUrl && current.gambarUrl !== gambarUrl) await cleanupUpload(current.gambarUrl)
    await logActivity(admin.id, 'UBAH_BERITA', judul)
  } else {
    const slug = await uniqueSlug(judul, async s => (await prisma.news.count({ where: { slug: s } })) > 0)
    await prisma.news.create({
      data: {
        judul,
        slug,
        isi,
        kategori,
        gambarUrl,
        sumberNama: sumberNama || null,
        sumberUrl: sumberUrl || null,
        status,
        tanggalTerbit,
      },
    })
    await logActivity(admin.id, 'TAMBAH_BERITA', judul)
  }

  revalidatePath('/')
  revalidatePath('/berita')
  revalidatePath('/admin/konten/berita')
  redirect('/admin/konten/berita?ok=simpan')
}

export async function deleteNews(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const news = await prisma.news.delete({ where: { id } })
  await cleanupUpload(news.gambarUrl)
  await logActivity(admin.id, 'HAPUS_BERITA', news.judul)
  revalidatePath('/')
  revalidatePath('/berita')
  revalidatePath('/admin/konten/berita')
}

export async function uploadGalleryItems(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const ratio = String(formData.get('ratio') ?? 'auto')
  const caption = String(formData.get('caption') ?? '').trim()
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0)

  if (files.length === 0) {
    redirect('/admin/konten/galeri?error=file')
  }
  if (files.length > 10) {
    redirect('/admin/konten/galeri?error=banyak')
  }

  for (const file of files) {
    const isVideo = /\.(mp4|webm|ogg)$/i.test(file.name)
    if (isVideo) {
      const url = await saveVideoUpload(file, { isPublic: true })
      await prisma.galleryItem.create({
        data: { videoUrl: url, caption: caption || null, ratio: 'auto', urutan: 0 },
      })
    } else {
      const stored = await saveImageUpload(file, { isPublic: true })
      await prisma.galleryItem.create({
        data: {
          fotoUrl: stored.url,
          caption: caption || null,
          ratio: ['1:1', '4:3', '3:4', '16:9', '9:16', 'auto'].includes(ratio) ? ratio : 'auto',
          width: stored.width,
          height: stored.height,
        },
      })
    }
  }

  await logActivity(admin.id, 'TAMBAH_GALERI', `${files.length} media diunggah`)
  revalidatePath('/galeri')
  revalidatePath('/admin/konten/galeri')
  redirect('/admin/konten/galeri?ok=unggah')
}

export async function deleteGalleryItem(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.galleryItem.delete({ where: { id } })
  await cleanupUpload(item.fotoUrl)
  await cleanupUpload(item.videoUrl)
  await logActivity(admin.id, 'HAPUS_GALERI', item.caption || id)
  revalidatePath('/galeri')
  revalidatePath('/admin/konten/galeri')
}

export async function saveOfficer(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  const nama = String(formData.get('nama') ?? '').trim()
  const jabatan = String(formData.get('jabatan') ?? '').trim()
  const periode = String(formData.get('periode') ?? '').trim()
  const parentIdRaw = String(formData.get('parentId') ?? '').trim()
  const urutan = Number(formData.get('urutan') ?? 0) || 0
  const foto = formData.get('foto')

  if (!nama || !jabatan || !periode) {
    redirect('/admin/konten/pengurus?error=data')
  }
  if (parentIdRaw && parentIdRaw === id) {
    redirect('/admin/konten/pengurus?error=parent')
  }

  let fotoUrl: string | undefined
  if (foto instanceof File && foto.size > 0) {
    const stored = await saveImageUpload(foto, { isPublic: true })
    fotoUrl = stored.url
  }

  const data = {
    nama,
    jabatan,
    periode,
    urutan,
    parentId: parentIdRaw || null,
    ...(fotoUrl ? { fotoUrl } : {}),
  }

  if (id) {
    const current = await prisma.officer.findUnique({ where: { id } })
    if (!current) redirect('/admin/konten/pengurus?error=data')
    await prisma.officer.update({ where: { id }, data })
    if (fotoUrl && current.fotoUrl !== fotoUrl) await cleanupUpload(current.fotoUrl)
    await logActivity(admin.id, 'UBAH_PENGURUS', nama)
  } else {
    await prisma.officer.create({ data })
    await logActivity(admin.id, 'TAMBAH_PENGURUS', nama)
  }

  revalidatePath('/tentang')
  revalidatePath('/admin/konten/pengurus')
  redirect('/admin/konten/pengurus?ok=simpan')
}

export async function deleteOfficer(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.officer.delete({ where: { id } })
  await cleanupUpload(item.fotoUrl)
  await logActivity(admin.id, 'HAPUS_PENGURUS', item.nama)
  revalidatePath('/tentang')
  revalidatePath('/admin/konten/pengurus')
}

export async function saveAchievement(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  const judul = String(formData.get('judul') ?? '').trim()
  const kejuaraan = String(formData.get('kejuaraan') ?? '').trim()
  const kategori = String(formData.get('kategori') ?? '').trim()
  const namaAtlet = String(formData.get('namaAtlet') ?? '').trim()
  const tahun = Number(formData.get('tahun') ?? 0)
  const foto = formData.get('foto')

  if (!judul || !kejuaraan || !kategori || !namaAtlet || !tahun) {
    redirect('/admin/konten/prestasi?error=data')
  }

  let fotoUrl: string | undefined
  if (foto instanceof File && foto.size > 0) {
    const stored = await saveImageUpload(foto, { isPublic: true })
    fotoUrl = stored.url
  }

  const data = {
    judul,
    kejuaraan,
    kategori,
    namaAtlet,
    tahun,
    ...(fotoUrl ? { fotoUrl } : {}),
  }

  if (id) {
    const current = await prisma.achievement.findUnique({ where: { id } })
    if (!current) redirect('/admin/konten/prestasi?error=data')
    await prisma.achievement.update({ where: { id }, data })
    if (fotoUrl && current.fotoUrl !== fotoUrl) await cleanupUpload(current.fotoUrl)
  } else {
    await prisma.achievement.create({ data })
  }

  await logActivity(admin.id, id ? 'UBAH_PRESTASI' : 'TAMBAH_PRESTASI', judul)
  revalidatePath('/prestasi')
  revalidatePath('/admin/konten/prestasi')
  redirect('/admin/konten/prestasi?ok=simpan')
}

export async function deleteAchievement(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.achievement.delete({ where: { id } })
  await cleanupUpload(item.fotoUrl)
  await logActivity(admin.id, 'HAPUS_PRESTASI', item.judul)
  revalidatePath('/prestasi')
  revalidatePath('/admin/konten/prestasi')
}

export async function saveEvent(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  const judul = String(formData.get('judul') ?? '').trim()
  const deskripsi = String(formData.get('deskripsi') ?? '').trim()
  const tanggal = String(formData.get('tanggal') ?? '').trim()
  const lokasi = String(formData.get('lokasi') ?? '').trim()
  const kategori = String(formData.get('kategori') ?? 'Kegiatan').trim() || 'Kegiatan'
  const poster = formData.get('poster')

  if (!judul || !deskripsi || !tanggal || !lokasi) {
    redirect('/admin/konten/agenda?error=data')
  }

  let posterUrl: string | undefined
  if (poster instanceof File && poster.size > 0) {
    const stored = await saveImageUpload(poster, { isPublic: true })
    posterUrl = stored.url
  }

  const data = {
    judul,
    deskripsi,
    tanggal: new Date(tanggal),
    lokasi,
    kategori,
    ...(posterUrl ? { posterUrl } : {}),
  }

  if (id) {
    const current = await prisma.event.findUnique({ where: { id } })
    if (!current) redirect('/admin/konten/agenda?error=data')
    await prisma.event.update({ where: { id }, data })
    if (posterUrl && current.posterUrl !== posterUrl) await cleanupUpload(current.posterUrl)
  } else {
    await prisma.event.create({ data })
  }

  await logActivity(admin.id, id ? 'UBAH_AGENDA' : 'TAMBAH_AGENDA', judul)
  revalidatePath('/agenda')
  revalidatePath('/admin/konten/agenda')
  redirect('/admin/konten/agenda?ok=simpan')
}

export async function deleteEvent(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.event.delete({ where: { id } })
  await cleanupUpload(item.posterUrl)
  await logActivity(admin.id, 'HAPUS_AGENDA', item.judul)
  revalidatePath('/agenda')
  revalidatePath('/admin/konten/agenda')
}

export async function saveLetterTemplate(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  const judul = String(formData.get('judul') ?? '').trim()
  const deskripsi = String(formData.get('deskripsi') ?? '').trim()
  const visibility = String(formData.get('visibility') ?? 'PRIVATE') === 'PUBLIC' ? 'PUBLIC' : 'PRIVATE'
  const urutan = Number(formData.get('urutan') ?? 0) || 0
  const fileUrlInput = String(formData.get('fileUrl') ?? '').trim()
  const file = formData.get('file')

  if (!judul || !deskripsi) {
    redirect('/admin/konten/surat?error=data')
  }

  let fileUrl = fileUrlInput
  if (file instanceof File && file.size > 0) {
    fileUrl = await saveDocUpload(file, { isPublic: visibility === 'PUBLIC' })
  }

  if (!fileUrl) {
    redirect('/admin/konten/surat?error=file')
  }
  if (!fileUrl.startsWith('/') && !/^https?:\/\//i.test(fileUrl)) {
    redirect('/admin/konten/surat?error=file')
  }

  if (id) {
    const current = await prisma.letterTemplate.findUnique({ where: { id } })
    if (!current) redirect('/admin/konten/surat?error=data')

    await prisma.letterTemplate.update({
      where: { id },
      data: { judul, deskripsi, visibility, urutan, fileUrl },
    })

    if (current.fileUrl !== fileUrl) await cleanupUpload(current.fileUrl)

    if (current.fileUrl.startsWith('/api/uploads/')) {
      const filename = current.fileUrl.replace('/api/uploads/', '')
      await prisma.uploadFile.updateMany({
        where: { filename },
        data: { isPublic: visibility === 'PUBLIC' },
      })
    }
    await logActivity(admin.id, 'UBAH_SURAT', judul)
  } else {
    const slug = await uniqueSlug(judul, async s => (await prisma.letterTemplate.count({ where: { slug: s } })) > 0)
    await prisma.letterTemplate.create({
      data: { judul, slug, deskripsi, visibility, urutan, fileUrl },
    })
    await logActivity(admin.id, 'TAMBAH_SURAT', judul)
  }

  revalidatePath('/surat')
  revalidatePath('/admin/konten/surat')
  redirect('/admin/konten/surat?ok=simpan')
}

export async function deleteLetterTemplate(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.letterTemplate.delete({ where: { id } })
  await cleanupUpload(item.fileUrl)
  await logActivity(admin.id, 'HAPUS_SURAT', item.judul)
  revalidatePath('/surat')
  revalidatePath('/admin/konten/surat')
}

export async function toggleLetterVisibility(formData: FormData) {
  const admin = await requireRole('ADMIN')
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.letterTemplate.findUnique({ where: { id } })
  if (!item) return
  const visibility = item.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC'
  await prisma.letterTemplate.update({ where: { id }, data: { visibility } })
  if (item.fileUrl.startsWith('/api/uploads/')) {
    await prisma.uploadFile.updateMany({
      where: { filename: item.fileUrl.replace('/api/uploads/', '') },
      data: { isPublic: visibility === 'PUBLIC' },
    })
  }
  await logActivity(admin.id, 'UBAH_VISIBILITAS_SURAT', `${item.judul} -> ${visibility}`)
  revalidatePath('/surat')
  revalidatePath('/admin/konten/surat')
}
