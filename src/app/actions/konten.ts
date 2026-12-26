'use server'

import prisma from '@/lib/prisma'
import { requireActiveAdmin } from '@/lib/authz'
import { logActivity } from '@/lib/activity'
import { saveDocUpload, saveImageUpload, saveVideoUpload, deleteUpload } from '@/lib/storage'
import { uniqueSlug } from '@/lib/slug'
import { normalizeInstagram } from '@/lib/officers'
import { UBG_PRODI } from '@/lib/taekwondo'
import { TINGKAT_OPTIONS } from '@/lib/prestasi'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function cleanupUpload(url: string | null | undefined) {
  if (!url?.startsWith('/api/uploads/')) return
  const stillUsed =
    (await prisma.galleryItem.count({ where: { OR: [{ fotoUrl: url }, { videoUrl: url }] } })) +
    (await prisma.news.count({ where: { gambarUrl: url } })) +
    (await prisma.officer.count({ where: { fotoUrl: url } })) +
    (await prisma.achievement.count({ where: { fotoUrl: url } })) +
    (await prisma.letterTemplate.count({ where: { fileUrl: url } }))
  if (stillUsed === 0) await deleteUpload(url)
}

export async function saveNews(formData: FormData) {
  const admin = await requireActiveAdmin()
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
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const news = await prisma.news.delete({ where: { id } })
  await cleanupUpload(news.gambarUrl)
  await logActivity(admin.id, 'HAPUS_BERITA', news.judul)
  revalidatePath('/')
  revalidatePath('/berita')
  revalidatePath('/admin/konten/berita')
}

const GALLERY_RATIOS = ['1:1', '4:3', '3:4', '16:9', '9:16', 'auto']

function parseTanggalInput(raw: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null
  const [year, month, day] = raw.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return date
}

function tanggalHariIni() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? ''
  return parseTanggalInput(`${part('year')}-${part('month')}-${part('day')}`) ?? new Date()
}

function normalizeGalleryRatio(ratio: string) {
  return GALLERY_RATIOS.includes(ratio) ? ratio : 'auto'
}

export async function uploadGalleryItems(formData: FormData) {
  const admin = await requireActiveAdmin()
  const ratio = normalizeGalleryRatio(String(formData.get('ratio') ?? 'auto'))
  const caption = String(formData.get('caption') ?? '').trim()
  const tanggalInput = String(formData.get('tanggal') ?? '').trim()
  const captionLines = String(formData.get('captions') ?? '')
    .split('\n')
    .map(line => line.trim().slice(0, 200))
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0)

  if (files.length === 0) {
    redirect('/admin/konten/galeri?error=file')
  }
  if (files.length > 10) {
    redirect('/admin/konten/galeri?error=banyak')
  }

  const post = await prisma.galleryPost.create({
    data: {
      caption: caption || null,
      tanggal: parseTanggalInput(tanggalInput) ?? tanggalHariIni(),
      ratio,
    },
  })

  let urutan = 0
  for (const file of files) {
    const order = urutan++
    const itemCaption = captionLines[order] || null
    const isVideo = /\.(mp4|webm|ogg)$/i.test(file.name)
    if (isVideo) {
      const url = await saveVideoUpload(file, { isPublic: true })
      await prisma.galleryItem.create({
        data: { postId: post.id, videoUrl: url, caption: itemCaption, ratio: 'auto', urutan: order },
      })
    } else {
      const stored = await saveImageUpload(file, { isPublic: true })
      await prisma.galleryItem.create({
        data: {
          postId: post.id,
          fotoUrl: stored.url,
          caption: itemCaption,
          ratio,
          width: stored.width,
          height: stored.height,
          urutan: order,
        },
      })
    }
  }

  await logActivity(admin.id, 'TAMBAH_GALERI', `${files.length} media diunggah dalam satu album`)
  revalidatePath('/galeri')
  revalidatePath('/admin/konten/galeri')
  redirect('/admin/konten/galeri?ok=unggah')
}

export async function updateGalleryPost(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  const post = id ? await prisma.galleryPost.findUnique({ where: { id }, include: { items: true } }) : null
  if (!post) redirect('/admin/konten/galeri?error=data')

  const caption = String(formData.get('caption') ?? '').trim()
  const tanggalInput = String(formData.get('tanggal') ?? '').trim()
  const ratio = normalizeGalleryRatio(String(formData.get('ratio') ?? post.ratio))

  await prisma.galleryPost.update({
    where: { id: post.id },
    data: {
      caption: caption || null,
      tanggal: parseTanggalInput(tanggalInput) ?? post.tanggal,
      ratio,
    },
  })

  const itemUpdates = post.items.flatMap(item => {
    const raw = formData.get(`itemCaption_${item.id}`)
    if (raw === null) return []
    const next = String(raw).trim().slice(0, 200) || null
    if ((item.caption ?? null) === next) return []
    return [prisma.galleryItem.update({ where: { id: item.id }, data: { caption: next } })]
  })
  if (itemUpdates.length > 0) await prisma.$transaction(itemUpdates)

  await logActivity(admin.id, 'UBAH_GALERI', caption || post.id)
  revalidatePath('/galeri')
  revalidatePath('/admin/konten/galeri')
  redirect('/admin/konten/galeri?ok=simpan')
}

export async function deleteGalleryPost(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const post = await prisma.galleryPost.findUnique({ where: { id }, include: { items: true } })
  if (!post) return

  await prisma.galleryItem.deleteMany({ where: { postId: post.id } })
  await prisma.galleryPost.delete({ where: { id: post.id } })
  for (const item of post.items) {
    await cleanupUpload(item.fotoUrl)
    await cleanupUpload(item.videoUrl)
  }
  await logActivity(admin.id, 'HAPUS_GALERI', post.caption || post.id)
  revalidatePath('/galeri')
  revalidatePath('/admin/konten/galeri')
}

export async function saveOfficer(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  const nama = String(formData.get('nama') ?? '').trim()
  const jabatan = String(formData.get('jabatan') ?? '').trim()
  let periode = String(formData.get('periode') ?? '').trim()
  if (periode === '__baru__') periode = String(formData.get('periodeBaru') ?? '').trim()
  const nim = String(formData.get('nim') ?? '').trim().slice(0, 30)
  const jurusan = String(formData.get('jurusan') ?? '').trim()
  const instagramRaw = String(formData.get('instagram') ?? '').trim()
  const instagram = normalizeInstagram(instagramRaw)
  const urutan = Number(formData.get('urutan') ?? 0) || 0
  const foto = formData.get('foto')

  if (!nama || !jabatan || !periode) {
    redirect('/admin/konten/pengurus?error=data')
  }
  if (jurusan && !UBG_PRODI.includes(jurusan)) {
    redirect('/admin/konten/pengurus?error=jurusan')
  }
  if (instagramRaw && !instagram) {
    redirect('/admin/konten/pengurus?error=instagram')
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
    nim: nim || null,
    jurusan: jurusan || null,
    instagram: instagram || null,
    urutan,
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
  revalidatePath('/tentang/kepengurusan-sebelumnya')
  revalidatePath('/admin/konten/pengurus')
  redirect('/admin/konten/pengurus?ok=simpan')
}

export async function deleteOfficer(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.officer.delete({ where: { id } })
  await cleanupUpload(item.fotoUrl)
  await logActivity(admin.id, 'HAPUS_PENGURUS', item.nama)
  revalidatePath('/tentang')
  revalidatePath('/tentang/kepengurusan-sebelumnya')
  revalidatePath('/admin/konten/pengurus')
}

export async function saveAchievement(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  const judul = String(formData.get('judul') ?? '').trim()
  const kejuaraan = String(formData.get('kejuaraan') ?? '').trim()
  const tingkat = String(formData.get('tingkat') ?? '').trim()
  const kategori = String(formData.get('kategori') ?? '').trim()
  const namaAtlet = String(formData.get('namaAtlet') ?? '').trim()
  const nim = String(formData.get('nim') ?? '').trim()
  const jurusan = String(formData.get('jurusan') ?? '').trim()
  const instagramRaw = String(formData.get('instagram') ?? '').trim()
  const deskripsi = String(formData.get('deskripsi') ?? '').trim().slice(0, 2000)
  const beritaUrlRaw = String(formData.get('beritaUrl') ?? '').trim()
  const tanggalInput = String(formData.get('tanggal') ?? '').trim()
  const tanggal = parseTanggalInput(tanggalInput)
  const tahun = tanggal ? tanggal.getUTCFullYear() : Number(formData.get('tahun') ?? 0)
  const foto = formData.get('foto')

  if (!judul || !kejuaraan || !kategori || !namaAtlet || !tahun) {
    redirect('/admin/konten/prestasi?error=data')
  }
  if (!(TINGKAT_OPTIONS as readonly string[]).includes(tingkat)) {
    redirect('/admin/konten/prestasi?error=tingkat')
  }
  if (jurusan && !UBG_PRODI.includes(jurusan)) {
    redirect('/admin/konten/prestasi?error=jurusan')
  }
  let instagram: string | null = null
  if (instagramRaw) {
    instagram = normalizeInstagram(instagramRaw)
    if (!instagram) redirect('/admin/konten/prestasi?error=instagram')
  }
  const beritaUrlValid = /^https?:\/\//i.test(beritaUrlRaw) || (beritaUrlRaw.startsWith('/') && !beritaUrlRaw.startsWith('//'))
  if (beritaUrlRaw && !beritaUrlValid) {
    redirect('/admin/konten/prestasi?error=berita')
  }

  let fotoUrl: string | undefined
  if (foto instanceof File && foto.size > 0) {
    const stored = await saveImageUpload(foto, { isPublic: true })
    fotoUrl = stored.url
  }

  const data = {
    judul,
    kejuaraan,
    tingkat,
    kategori,
    namaAtlet,
    nim: nim || null,
    jurusan: jurusan || null,
    instagram,
    tahun,
    tanggal: tanggal ?? null,
    deskripsi: deskripsi || null,
    beritaUrl: beritaUrlRaw || null,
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
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.achievement.delete({ where: { id } })
  await cleanupUpload(item.fotoUrl)
  await logActivity(admin.id, 'HAPUS_PRESTASI', item.judul)
  revalidatePath('/prestasi')
  revalidatePath('/admin/konten/prestasi')
}

export async function saveLetterTemplate(formData: FormData) {
  const admin = await requireActiveAdmin()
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

  revalidatePath('/kontak')
  revalidatePath('/admin/konten/surat')
  redirect('/admin/konten/surat?ok=simpan')
}

export async function deleteLetterTemplate(formData: FormData) {
  const admin = await requireActiveAdmin()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  const item = await prisma.letterTemplate.delete({ where: { id } })
  await cleanupUpload(item.fileUrl)
  await logActivity(admin.id, 'HAPUS_SURAT', item.judul)
  revalidatePath('/kontak')
  revalidatePath('/admin/konten/surat')
}

export async function toggleLetterVisibility(formData: FormData) {
  const admin = await requireActiveAdmin()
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
  revalidatePath('/kontak')
  revalidatePath('/admin/konten/surat')
}
