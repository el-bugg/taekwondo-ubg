import { randomUUID } from 'crypto'
import sharp, { type OutputInfo } from 'sharp'
import prisma from '@/lib/prisma'

const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const MAX_DOC_SIZE = 10 * 1024 * 1024
const MAX_VIDEO_SIZE = 25 * 1024 * 1024
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
const ALLOWED_DOC_EXTENSIONS = ['.pdf', '.docx', '.xlsx']
const ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.ogg']

const MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
}

export type StoredImage = {
  url: string
  width: number
  height: number
}

type Visibility = { isPublic?: boolean }

function validateImageMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 8) return false
  const hex = buffer.toString('hex', 0, 8).toUpperCase()

  if (ext === '.jpg' || ext === '.jpeg') return hex.startsWith('FFD8FF')
  if (ext === '.png') return hex.startsWith('89504E470D0A1A0A')
  if (ext === '.webp') {
    const ascii = buffer.toString('ascii', 0, 4)
    const ascii2 = buffer.toString('ascii', 8, 12)
    return ascii === 'RIFF' && ascii2 === 'WEBP'
  }
  return false
}

function validateVideoMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 12) return false
  if (ext === '.mp4') return buffer.toString('ascii', 4, 8) === 'ftyp'
  if (ext === '.webm') return buffer.toString('hex', 0, 4).toUpperCase() === '1A45DFA3'
  if (ext === '.ogg') return buffer.toString('ascii', 0, 4) === 'OggS'
  return false
}

function validateDocMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 8) return false
  const hex = buffer.toString('hex', 0, 8).toUpperCase()

  if (ext === '.pdf') return hex.startsWith('255044462D')
  if (ext === '.docx' || ext === '.xlsx') return hex.startsWith('504B0304')
  return false
}

async function storeFile(filename: string, mime: string, buffer: Buffer, isPublic = false) {
  await prisma.uploadFile.create({
    data: { filename, mime, data: Uint8Array.from(buffer), isPublic },
  })
  return `/api/uploads/${filename}`
}

/**
 * Simpan foto: validasi, perbaiki orientasi, kecilkan ke max 2000px, dan
 * konversi ke WEBP agar hemat kuota database.
 */
export async function saveImageUpload(file: File, options: Visibility = {}): Promise<StoredImage> {
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(`Ukuran file "${file.name}" terlalu besar. Maksimal 10 MB.`)
  }

  const originalName = file.name.toLowerCase()
  const ext = ALLOWED_IMAGE_EXTENSIONS.find(e => originalName.endsWith(e))
  if (!ext) {
    throw new Error(`Tipe file "${file.name}" tidak diizinkan. Hanya JPG, PNG, atau WEBP.`)
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  if (!validateImageMagicBytes(buffer, ext)) {
    throw new Error(`File "${file.name}": konten tidak sesuai tipe yang diklaim.`)
  }

  let processed: { data: Buffer; info: OutputInfo }
  try {
    processed = await sharp(buffer, { failOn: 'error' })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true })
  } catch {
    throw new Error(`File "${file.name}" tidak dapat diproses sebagai gambar.`)
  }

  const filename = `${randomUUID()}.webp`
  const url = await storeFile(filename, 'image/webp', processed.data, options.isPublic)

  await prisma.uploadFile.update({
    where: { filename },
    data: { width: processed.info.width, height: processed.info.height },
  })

  return { url, width: processed.info.width, height: processed.info.height }
}

export async function saveMultipleImageUploads(files: File[], options: Visibility = {}): Promise<StoredImage[]> {
  const results: StoredImage[] = []
  for (const file of files) {
    results.push(await saveImageUpload(file, options))
  }
  return results
}

export async function saveDocUpload(file: File, options: Visibility = {}): Promise<string> {
  if (file.size > MAX_DOC_SIZE) {
    throw new Error(`Ukuran file "${file.name}" terlalu besar. Maksimal 10 MB.`)
  }

  const originalName = file.name.toLowerCase()
  const ext = ALLOWED_DOC_EXTENSIONS.find(e => originalName.endsWith(e))
  if (!ext) {
    throw new Error(`Tipe file "${file.name}" tidak diizinkan. Hanya PDF, DOCX, atau XLSX.`)
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  if (!validateDocMagicBytes(buffer, ext)) {
    throw new Error(`File "${file.name}": konten tidak sesuai tipe yang diklaim.`)
  }

  return storeFile(randomUUID() + ext, MIME_TYPES[ext], buffer, options.isPublic)
}

export async function saveVideoUpload(file: File, options: Visibility = {}): Promise<string> {
  if (file.size > MAX_VIDEO_SIZE) {
    throw new Error(`Ukuran video "${file.name}" terlalu besar. Maksimal 25 MB.`)
  }

  const originalName = file.name.toLowerCase()
  const ext = ALLOWED_VIDEO_EXTENSIONS.find(e => originalName.endsWith(e))
  if (!ext) {
    throw new Error(`Tipe video "${file.name}" tidak diizinkan. Gunakan MP4, WEBM, atau OGG.`)
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  if (!validateVideoMagicBytes(buffer, ext)) {
    throw new Error(`File "${file.name}": konten tidak sesuai tipe yang diklaim.`)
  }

  return storeFile(randomUUID() + ext, MIME_TYPES[ext], buffer, options.isPublic)
}

export async function saveMultipleVideoUploads(files: File[], options: Visibility = {}): Promise<string[]> {
  const urls: string[] = []
  for (const file of files) {
    urls.push(await saveVideoUpload(file, options))
  }
  return urls
}

export async function deleteUpload(urlPath: string): Promise<void> {
  try {
    const filename = urlPath.replace('/api/uploads/', '')
    await prisma.uploadFile.deleteMany({ where: { filename } })
  } catch {
    // Abaikan error hapus file
  }
}
