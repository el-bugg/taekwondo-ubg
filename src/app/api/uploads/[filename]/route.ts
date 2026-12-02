import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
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

  const file = await prisma.uploadFile.findUnique({ where: { filename } })
  if (!file) {
    return new NextResponse('File not found', { status: 404 })
  }

  const isDownload = (file.mime === 'application/pdf' || filename.endsWith('.docx') || filename.endsWith('.xlsx'))

  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      'Content-Type': file.mime || 'application/octet-stream',
      'Cache-Control': 'private, max-age=3600',
      ...(isDownload ? { 'Content-Disposition': `attachment; filename="${filename}"` } : {}),
    }
  })
}
