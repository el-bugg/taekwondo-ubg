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

  if (!/^[\w-]+\.(jpg|jpeg|png|webp|mp4|webm|ogg|pdf|docx|xlsx)$/.test(filename)) {
    return new NextResponse('Invalid filename', { status: 400 })
  }

  const file = await prisma.uploadFile.findUnique({ where: { filename } })
  if (!file) {
    return new NextResponse('File not found', { status: 404 })
  }

  if (!file.isPublic) {
    const session = await auth()
    if (!session?.user || session.user.invalid) {
      return new NextResponse('Unauthorized', { status: 401 })
    }
  }

  const data = new Uint8Array(file.data)
  const isPdf = file.mime === 'application/pdf'
  const isOffice = filename.endsWith('.docx') || filename.endsWith('.xlsx')
  const wantsDownload = isOffice || req.nextUrl.searchParams.get('download') === '1'
  const headers = new Headers({
    'Content-Type': file.mime || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Cache-Control': file.isPublic ? 'public, max-age=31536000, immutable' : 'private, max-age=300',
    'Accept-Ranges': 'bytes',
  })
  if (wantsDownload) {
    const name = safeDownloadName(req.nextUrl.searchParams.get('name'), filename)
    headers.set('Content-Disposition', `attachment; filename="${name}"`)
  } else if (isPdf) {
    headers.set('Content-Disposition', 'inline')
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
