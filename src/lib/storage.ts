import { writeFile, mkdir, unlink } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'
import { existsSync } from 'fs'

const uploadsDirectory = () => process.env.UPLOAD_DIR || join(process.cwd(), 'private_uploads')

// ==========================================
// Konfigurasi
// ==========================================
const MAX_IMAGE_SIZE = 2 * 1024 * 1024  // 2 MB
const MAX_DOC_SIZE = 5 * 1024 * 1024    // 5 MB
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
const ALLOWED_DOC_EXTENSIONS = ['.pdf', '.docx', '.xlsx']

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

function validateDocMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 8) return false
  const hex = buffer.toString('hex', 0, 8).toUpperCase()

  if (ext === '.pdf') return hex.startsWith('255044462D')
  // DOCX/XLSX = ZIP format: PK
  if (ext === '.docx' || ext === '.xlsx') return hex.startsWith('504B0304')
  return false
}

// ==========================================
// Fungsi penyimpanan
// ==========================================
async function ensureDir(dir: string) {
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true })
  }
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

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  if (!validateImageMagicBytes(buffer, ext)) {
    throw new Error(`File "${file.name}": konten tidak sesuai tipe yang diklaim.`)
  }

  const filename = randomUUID() + ext
  const uploadsDir = uploadsDirectory()
  await ensureDir(uploadsDir)
  await writeFile(join(uploadsDir, filename), buffer)

  return `/api/uploads/${filename}`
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

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  if (!validateDocMagicBytes(buffer, ext)) {
    throw new Error(`File "${file.name}": konten tidak sesuai tipe yang diklaim.`)
  }

  const filename = randomUUID() + ext
  const uploadsDir = uploadsDirectory()
  await ensureDir(uploadsDir)
  await writeFile(join(uploadsDir, filename), buffer)

  return `/api/uploads/${filename}`
}

/**
 * Hapus file dari storage (opsional, cleanup)
 */
export async function deleteUpload(urlPath: string): Promise<void> {
  try {
    const filename = urlPath.replace('/api/uploads/', '')
    const filePath = join(uploadsDirectory(), filename)
    if (existsSync(filePath)) {
      await unlink(filePath)
    }
  } catch {
    // Abaikan error hapus file
  }
}

// Legacy alias – dipertahankan agar kode lama tidak rusak
export const saveUpload = saveImageUpload
