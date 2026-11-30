import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { join } from 'path'
import { existsSync } from 'fs'
import { readFile } from 'fs/promises'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params

  // Sanitasi: hanya karakter aman (UUID + ekstensi)
  if (!/^[\w-]+\.(jpg|jpeg|png|webp|pdf|docx|xlsx)$/.test(filename)) {
    return new NextResponse('Invalid filename', { status: 400 })
  }

  const session = await auth()
  if (!session?.user) {
    const isPublicGalleryImage = /\.(jpg|jpeg|png|webp)$/i.test(filename) && await prisma.galleryItem.findFirst({ where: { fotoUrl: `/api/uploads/${filename}` }, select: { id: true } })
    if (!isPublicGalleryImage) return new NextResponse('Unauthorized', { status: 401 })
  }

  const filePath = join(process.env.UPLOAD_DIR || join(process.cwd(), 'private_uploads'), filename)
  if (!existsSync(filePath)) {
    return new NextResponse('File not found', { status: 404 })
  }

  const fileBuffer = await readFile(filePath)

  let contentType = 'application/octet-stream'
  const nameLower = filename.toLowerCase()
  if (nameLower.endsWith('.jpg') || nameLower.endsWith('.jpeg')) {
    contentType = 'image/jpeg'
  } else if (nameLower.endsWith('.png')) {
    contentType = 'image/png'
  } else if (nameLower.endsWith('.webp')) {
    contentType = 'image/webp'
  } else if (nameLower.endsWith('.pdf')) {
    contentType = 'application/pdf'
  } else if (nameLower.endsWith('.docx')) {
    contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  } else if (nameLower.endsWith('.xlsx')) {
    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  }

  const isDownload = nameLower.endsWith('.pdf') || nameLower.endsWith('.docx') || nameLower.endsWith('.xlsx')

  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=3600',
      ...(isDownload ? { 'Content-Disposition': `attachment; filename="${filename}"` } : {}),
    }
  })
}
