import type { NextRequest } from 'next/server'
import { createHash, timingSafeEqual } from 'node:crypto'
import prisma from '@/lib/prisma'
import { UBG_PRODI } from '@/lib/taekwondo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_HASH = 'f8c60391ed32770b7b2063877e17bab08cefd0c8c0b130466239d109e08ac079'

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
  const [officers, achievements, members] = await Promise.all([
    prisma.officer.findMany({ select: { nim: true, jurusan: true } }),
    prisma.achievement.findMany({ select: { nim: true, jurusan: true } }),
    prisma.member.findMany({ select: { nim: true, prodi: true, angkatan: true } }),
  ])
  return Response.json({
    officers: {
      total: officers.length,
      missingNim: officers.filter(row => !row.nim?.trim()).length,
      missingJurusan: officers.filter(row => !row.jurusan?.trim()).length,
    },
    achievements: {
      total: achievements.length,
      missingNim: achievements.filter(row => !row.nim?.trim()).length,
      missingJurusan: achievements.filter(row => !row.jurusan?.trim()).length,
    },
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

  const body = (await request.json().catch(() => null)) as
    | { officers?: unknown; achievements?: unknown; members?: unknown }
    | null
  if (!body || !Array.isArray(body.officers) || !Array.isArray(body.achievements) || !Array.isArray(body.members)) {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }

  const skipped: string[] = []
  let updatedOfficers = 0
  let updatedAchievements = 0
  let updatedMembers = 0

  for (const raw of body.officers.slice(0, 100)) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = clean(item.id, 80)
    const nim = clean(item.nim, 30)
    const jurusan = clean(item.jurusan, 80)
    if (!id || !/^[A-Za-z0-9]{8,20}$/.test(nim) || !UBG_PRODI.includes(jurusan)) {
      if (id) skipped.push(id)
      continue
    }
    const found =
      (await prisma.officer.findUnique({ where: { id }, select: { id: true } })) ??
      (clean(item.nama, 150) && clean(item.jabatan, 150) && clean(item.periode, 80)
        ? await prisma.officer.findFirst({
            where: {
              nama: clean(item.nama, 150),
              jabatan: clean(item.jabatan, 150),
              periode: clean(item.periode, 80),
            },
            select: { id: true },
          })
        : null)
    if (!found) {
      skipped.push(id)
      continue
    }
    await prisma.officer.update({ where: { id: found.id }, data: { nim, jurusan } })
    updatedOfficers += 1
  }

  for (const raw of body.achievements.slice(0, 100)) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = clean(item.id, 80)
    const nim = clean(item.nim, 30)
    const jurusan = clean(item.jurusan, 80)
    if (!id || !/^[A-Za-z0-9]{8,20}$/.test(nim) || !UBG_PRODI.includes(jurusan)) {
      if (id) skipped.push(id)
      continue
    }
    const found = await prisma.achievement.findUnique({ where: { id }, select: { id: true } })
    if (!found) {
      skipped.push(id)
      continue
    }
    await prisma.achievement.update({ where: { id }, data: { nim, jurusan } })
    updatedAchievements += 1
  }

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

  return Response.json({ ok: true, updatedOfficers, updatedAchievements, updatedMembers, skipped })
}
