import type { NextRequest } from 'next/server'
import { createHash, timingSafeEqual } from 'node:crypto'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_HASH = 'f6b7113236b92371ce653f667747a5e0eb7f4cd2b5ea71e788affb34996ad5f4'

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
  const members = await prisma.member.findMany({ select: { nim: true, prodi: true, angkatan: true } })
  return Response.json({
    members: {
      total: members.length,
      missingNim: members.filter(row => !row.nim?.trim()).length,
      missingProdi: members.filter(row => !row.prodi?.trim()).length,
      missingAngkatan: members.filter(row => !row.angkatan?.trim()).length,
    },
  })
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return new Response('Unauthorized', { status: 401 })

  const body = (await request.json().catch(() => null)) as { members?: unknown } | null
  if (!body || !Array.isArray(body.members)) {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }

  const skipped: string[] = []
  let updatedMembers = 0

  for (const raw of body.members.slice(0, 100)) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = clean(item.id, 80)
    const nim = clean(item.nim, 30)
    const prodi = clean(item.prodi, 100)
    const angkatan = clean(item.angkatan, 4)
    if (!id || (nim && !/^[A-Za-z0-9]{8,20}$/.test(nim)) || (angkatan && !/^\d{4}$/.test(angkatan))) {
      if (id) skipped.push(id)
      continue
    }
    const current = await prisma.member.findUnique({ where: { id }, select: { id: true } })
    if (!current) {
      skipped.push(id)
      continue
    }
    await prisma.member.update({
      where: { id },
      data: { nim: nim || null, prodi: prodi || null, angkatan: angkatan || null },
    })
    updatedMembers += 1
  }

  return Response.json({ ok: true, updatedMembers, skipped })
}
