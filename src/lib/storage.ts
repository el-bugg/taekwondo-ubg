import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'
import { existsSync } from 'fs'

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf']

function validateMagicBytes(buffer: Buffer): boolean {
    // JPG: FF D8 FF
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    // PDF: 25 50 44 46 2D

    if (buffer.length < 8) return false;

    const hex = buffer.toString('hex', 0, 8).toUpperCase();

    const isJpg = hex.startsWith('FFD8FF');
    const isPng = hex.startsWith('89504E470D0A1A0A');
    const isPdf = hex.startsWith('255044462D');

    return isJpg || isPng || isPdf;
}

export async function saveUpload(file: File): Promise<string> {
    if (file.size > MAX_SIZE) {
        throw new Error('Ukuran file terlalu besar. Maksimal 2 MB.')
    }

    const originalName = file.name.toLowerCase()
    const ext = ALLOWED_EXTENSIONS.find(e => originalName.endsWith(e))
    if (!ext) {
        throw new Error('Ekstensi file tidak diizinkan.')
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    if (!validateMagicBytes(buffer)) {
        throw new Error('Manipulasi ekstensi file terdeteksi! Hanya didukung JPG, PNG, atau PDF yang sebenarnya.')
    }

    const filename = randomUUID() + ext
    // Simpan di luar public
    const uploadsDir = join(process.cwd(), 'private_uploads')

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
    }

    const filePath = join(uploadsDir, filename)
    await writeFile(filePath, buffer)

    return `/api/uploads/${filename}`
}
