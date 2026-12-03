import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'

function safeDownloadName(requested: string | null, fallback: string) {
  if (!requested) return fallback
  const cleaned = requested.replace(/[^\w.\- ()]+/g, '_').trim().slice(0, 120)
  if (!cleaned) return fallback
  const ext = fallback.slice(fallback.lastIndexOf('.'))
  return cleaned.includes('.') ? cleaned : cleaned + ext
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params

  // Sanitasi: hanya karakter aman (UUID + ekstensi)
  if (!/^[\w-]+\.(jpg|jpeg|png|webp|mp4|webm|ogg|pdf|docx|xlsx)$/.test(filename)) {
    return new NextResponse('Invalid filename', { status: 400 })
  }

  const session = await auth()
  if (!session?.user) {
    const mediaUrl = `/api/uploads/${filename}`
    const isPublicGalleryMedia = /\.(jpg|jpeg|png|webp|mp4|webm|ogg)$/i.test(filename) && await prisma.galleryItem.findFirst({
      where: { OR: [{ fotoUrl: mediaUrl }, { videoUrl: mediaUrl }] },
      select: { id: true },
    })
    if (!isPublicGalleryMedia) return new NextResponse('Unauthorized', { status: 401 })
  }

  const file = await prisma.uploadFile.findUnique({ where: { filename } })
  if (!file) {
    return new NextResponse('File not found', { status: 404 })
  }

  const data = new Uint8Array(file.data)
  const isDoc = file.mime === 'application/pdf' || filename.endsWith('.docx') || filename.endsWith('.xlsx')
  const wantsDownload = isDoc || req.nextUrl.searchParams.get('download') === '1'
  const headers = new Headers({
    'Content-Type': file.mime || 'application/octet-stream',
    'Cache-Control': 'private, max-age=3600',
    'Accept-Ranges': 'bytes',
  })
  if (wantsDownload) {
    const name = safeDownloadName(req.nextUrl.searchParams.get('name'), filename)
    headers.set('Content-Disposition', `attachment; filename="${name}"`)
  }

  const range = req.headers.get('range')
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
    if (match) {
      const start = match[1] ? Number(match[1]) : 0
      const end = match[2] ? Math.min(Number(match[2]), data.length - 1) : data.length - 1
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < data.length) {
        const chunk = data.subarray(start, end + 1)
        headers.set('Content-Range', `bytes ${start}-${end}/${data.length}`)
        headers.set('Content-Length', String(chunk.length))
        return new NextResponse(chunk, { status: 206, headers })
      }
      return new NextResponse('Range Not Satisfiable', { status: 416, headers: { 'Content-Range': `bytes */${data.length}` } })
    }
  }

  headers.set('Content-Length', String(data.length))
  return new NextResponse(data, { headers })
}
