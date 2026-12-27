import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { UBG_PRODI } from '@/lib/taekwondo'

const TOKEN_HASH = '81127b7a2991d8ed721906568a6a19d2d0e8f63e915a6fe5957d2b5207e0892d'

async function authorized(req: NextRequest) {
  const header = req.headers.get('authorization') ?? ''
  const raw = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!raw) return false
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
  const hex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
  return hex === TOKEN_HASH
}

export async function GET(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const [officers, achievements] = await Promise.all([
    prisma.officer.findMany({ select: { id: true, nim: true, jurusan: true } }),
    prisma.achievement.findMany({ select: { id: true, nim: true, jurusan: true } }),
  ])
  return NextResponse.json({
    officers: { total: officers.length, missingNim: officers.filter(o => !o.nim).length, missingJurusan: officers.filter(o => !o.jurusan).length },
    achievements: { total: achievements.length, missingNim: achievements.filter(a => !a.nim).length, missingJurusan: achievements.filter(a => !a.jurusan).length },
  })
}

export async function POST(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const body = await req.json().catch(() => null)
  if (!body || !Array.isArray(body.officers) || !Array.isArray(body.achievements)) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }
  const skipped: string[] = []
  let updatedOfficers = 0
  let updatedAchievements = 0
  for (const item of body.officers) {
    if (!item?.id || !/^[A-Za-z0-9]{8,20}$/.test(item.nim ?? '') || !UBG_PRODI.includes(item.jurusan)) { skipped.push(String(item?.id)); continue }
    const found = await prisma.officer.findUnique({ where: { id: item.id }, select: { id: true } })
      ?? (item.nama && item.jabatan && item.periode
        ? await prisma.officer.findFirst({ where: { nama: item.nama, jabatan: item.jabatan, periode: item.periode }, select: { id: true } })
        : null)
    if (!found) { skipped.push(item.id); continue }
    await prisma.officer.update({ where: { id: found.id }, data: { nim: item.nim, jurusan: item.jurusan } })
    updatedOfficers += 1
  }
  for (const item of body.achievements) {
    if (!item?.id || !/^[A-Za-z0-9]{8,20}$/.test(item.nim ?? '') || !UBG_PRODI.includes(item.jurusan)) { skipped.push(String(item?.id)); continue }
    const found = await prisma.achievement.findUnique({ where: { id: item.id }, select: { id: true } })
    if (!found) { skipped.push(item.id); continue }
    await prisma.achievement.update({ where: { id: item.id }, data: { nim: item.nim, jurusan: item.jurusan } })
    updatedAchievements += 1
  }
  return NextResponse.json({ ok: true, updatedOfficers, updatedAchievements, skipped })
}
