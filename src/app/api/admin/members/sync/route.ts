import type { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

async function requireAdmin() {
  const session = await auth()
  if (!session?.user || session.user.invalid || session.user.role !== 'ADMIN' || session.user.mustChangePassword) {
    return false
  }
  return true
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return new Response('Unauthorized', { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as { enrich?: unknown; add?: unknown } | null
  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }

  const enrich = Array.isArray(body.enrich) ? body.enrich.slice(0, 200) : []
  const add = Array.isArray(body.add) ? body.add.slice(0, 200) : []
  let updated = 0
  let inserted = 0

  for (const raw of enrich) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = clean(item.id, 80)
    if (!id) continue
    const current = await prisma.member.findUnique({ where: { id } })
    if (!current) continue
    const data: { nim?: string; prodi?: string; kontak?: string } = {}
    const nim = clean(item.nim, 30)
    const prodi = clean(item.prodi, 100)
    const kontak = clean(item.kontak, 30)
    if (nim && !current.nim?.trim()) data.nim = nim
    if (prodi && !current.prodi?.trim()) data.prodi = prodi
    if (kontak && !current.kontak?.trim()) data.kontak = kontak
    if (Object.keys(data).length === 0) continue
    await prisma.member.update({ where: { id }, data })
    updated += 1
  }

  for (const raw of add) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = clean(item.id, 80)
    const nama = clean(item.nama, 150)
    if (!id || !nama) continue
    const existing = await prisma.member.findUnique({ where: { id } })
    if (existing) continue
    const urutan = Number(item.urutan)
    await prisma.member.create({
      data: {
        id,
        nama,
        nim: clean(item.nim, 30) || null,
        prodi: clean(item.prodi, 100) || null,
        kontak: clean(item.kontak, 30) || null,
        urutan: Number.isFinite(urutan) ? Math.trunc(urutan) : 0,
      },
    })
    inserted += 1
  }

  return Response.json({ ok: true, updated, inserted })
}
