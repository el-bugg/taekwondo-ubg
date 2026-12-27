import type { NextRequest } from 'next/server'
import { createHash, timingSafeEqual } from 'node:crypto'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_HASH = '6da09181eb038b696b1f0aaa60f6ce31a98fe27a15c3e1f9be595191af08ceb6'

function authorized(request: NextRequest) {
  const header = request.headers.get('authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return false
  const digest = createHash('sha256').update(token).digest()
  const expected = Buffer.from(TOKEN_HASH, 'hex')
  return digest.length === expected.length && timingSafeEqual(digest, expected)
}

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return new Response('Unauthorized', { status: 401 })
  const rows = await prisma.member.findMany({
    select: { nim: true, prodi: true, angkatan: true },
  })
  return Response.json({
    total: rows.length,
    missingNim: rows.filter(row => !row.nim?.trim()).length,
    missingProdi: rows.filter(row => !row.prodi?.trim()).length,
    missingAngkatan: rows.filter(row => !row.angkatan?.trim()).length,
  })
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return new Response('Unauthorized', { status: 401 })

  const body = (await request.json().catch(() => null)) as { updates?: unknown } | null
  const updates = Array.isArray(body?.updates) ? body.updates.slice(0, 200) : null
  if (!updates) return Response.json({ error: 'invalid' }, { status: 400 })

  let updated = 0
  const skipped: string[] = []

  for (const raw of updates) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = clean(item.id, 80)
    if (!id) continue

    const nim = clean(item.nim, 30)
    const prodi = clean(item.prodi, 100)
    const angkatan = clean(item.angkatan, 4)
    if (nim && !/^[A-Za-z0-9]{8,20}$/.test(nim)) {
      skipped.push(id)
      continue
    }
    if (angkatan && !/^\d{4}$/.test(angkatan)) {
      skipped.push(id)
      continue
    }

    const current = await prisma.member.findUnique({ where: { id }, select: { id: true } })
    if (!current) {
      skipped.push(id)
      continue
    }

    await prisma.member.update({
      where: { id },
      data: {
        nim: nim || null,
        prodi: prodi || null,
        angkatan: angkatan || null,
      },
    })
    updated += 1
  }

  return Response.json({ ok: true, updated, skipped })
}
