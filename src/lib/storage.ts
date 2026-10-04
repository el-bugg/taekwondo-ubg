import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'
import { existsSync } from 'fs'

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf']

export async function saveUpload(file: File): Promise<string> {
    // Validate size
    if (file.size > MAX_SIZE) {
        throw new Error('Ukuran file terlalu besar. Maksimal 2 MB.')
    }

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error('Tipe file tidak diizinkan. Gunakan JPG, PNG, atau PDF.')
    }

    // Get extension from file name
    const originalName = file.name.toLowerCase()
    const ext = ALLOWED_EXTENSIONS.find(e => originalName.endsWith(e))
    if (!ext) {
        throw new Error('Ekstensi file tidak diizinkan.')
    }

    // Randomize filename
    const filename = randomUUID() + ext
    const uploadsDir = join(process.cwd(), 'public', 'uploads')

    // Ensure uploads directory exists
    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
    }

    const filePath = join(uploadsDir, filename)
    const bytes = await file.arrayBuffer()
    await writeFile(filePath, Buffer.from(bytes))

    return `/uploads/${filename}`
}
