import { randomUUID } from 'crypto'
import prisma from '@/lib/prisma'

// ==========================================
// Konfigurasi
// ==========================================
const MAX_IMAGE_SIZE = 2 * 1024 * 1024  // 2 MB
const MAX_DOC_SIZE = 5 * 1024 * 1024    // 5 MB
const MAX_VIDEO_SIZE = 25 * 1024 * 1024 // 25 MB
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
const ALLOWED_DOC_EXTENSIONS = ['.pdf', '.docx', '.xlsx']
const ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.ogg']

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
}

// ==========================================
// Magic bytes validator
// ==========================================
function validateImageMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 8) return false
  const hex = buffer.toString('hex', 0, 8).toUpperCase()

  if (ext === '.jpg' || ext === '.jpeg') return hex.startsWith('FFD8FF')
  if (ext === '.png') return hex.startsWith('89504E470D0A1A0A')
  if (ext === '.webp') {
    // WEBP: RIFF????WEBP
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
  // DOCX/XLSX = ZIP format: PK
  if (ext === '.docx' || ext === '.xlsx') return hex.startsWith('504B0304')
  return false
}

// File disimpan di database supaya tidak hilang saat hosting gratis me-restart
// instance (filesystem platform seperti Render Free bersifat sementara).
async function storeFile(filename: string, mime: string, buffer: Buffer) {
  await prisma.uploadFile.create({
    data: { filename, mime, data: Uint8Array.from(buffer) },
  })
  return `/api/uploads/${filename}`
}

/**
 * Simpan 1 file gambar (JPG/PNG/WEBP, maks 2MB)
 */
export async function saveImageUpload(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(`Ukuran file "${file.name}" terlalu besar. Maksimal 2 MB.`)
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

  return storeFile(randomUUID() + ext, MIME_TYPES[ext], buffer)
}

/**
 * Simpan banyak file gambar sekaligus
 */
export async function saveMultipleImageUploads(files: File[]): Promise<string[]> {
  const urls: string[] = []
  for (const file of files) {
    const url = await saveImageUpload(file)
    urls.push(url)
  }
  return urls
}

/**
 * Simpan 1 file dokumen (PDF/DOCX/XLSX, maks 5MB)
 */
export async function saveDocUpload(file: File): Promise<string> {
  if (file.size > MAX_DOC_SIZE) {
    throw new Error(`Ukuran file "${file.name}" terlalu besar. Maksimal 5 MB.`)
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

  return storeFile(randomUUID() + ext, MIME_TYPES[ext], buffer)
}

/**
 * Simpan 1 file video (MP4/WEBM/OGG, maks 25MB)
 */
export async function saveVideoUpload(file: File): Promise<string> {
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

  return storeFile(randomUUID() + ext, MIME_TYPES[ext], buffer)
}

/**
 * Simpan banyak file video sekaligus
 */
export async function saveMultipleVideoUploads(files: File[]): Promise<string[]> {
  const urls: string[] = []
  for (const file of files) {
    const url = await saveVideoUpload(file)
    urls.push(url)
  }
  return urls
}

/**
 * Hapus file dari database (opsional, cleanup)
 */
export async function deleteUpload(urlPath: string): Promise<void> {
  try {
    const filename = urlPath.replace('/api/uploads/', '')
    await prisma.uploadFile.deleteMany({ where: { filename } })
  } catch {
    // Abaikan error hapus file
  }
}

// Legacy alias – dipertahankan agar kode lama tidak rusak
export const saveUpload = saveImageUpload
