'use server'

import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { cookies, headers } from 'next/headers'
import { getClientIp } from '@/lib/request-ip'
import { consumeRateLimit } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'
import { SABUK_LEVELS } from '@/lib/taekwondo'

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function normalizeName(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export async function submitContactAction(formData: FormData) {
  if (text(formData, 'website')) {
    redirect('/kontak?success=1')
  }

  const ip = getClientIp(await headers())
  if (!(await verifyTurnstile(text(formData, 'cf-turnstile-response'), ip))) {
    redirect('/kontak?error=verifikasi')
  }
  if (!(await consumeRateLimit(`kontak:${ip}`, 5, 60 * 60 * 1000)).allowed) {
    redirect('/kontak?error=limit')
  }

  const anonim = formData.get('anonim') === '1' || formData.get('anonim') === 'on'
  const nama = anonim ? 'Anonim' : text(formData, 'nama')
  const email = anonim ? '' : text(formData, 'email').toLowerCase()
  const pesan = text(formData, 'pesan')

  if ((!anonim && (nama.length < 3 || nama.length > 100 || !validEmail(email))) || pesan.length < 10 || pesan.length > 2000) {
    redirect('/kontak?error=validasi')
  }

  await prisma.contactMessage.create({ data: { nama, email, pesan } })
  redirect('/kontak?success=1')
}

export async function submitRegistrationAction(formData: FormData) {
  if (text(formData, 'website')) {
    redirect('/daftar?success=1')
  }

  const ip = getClientIp(await headers())
  if (!(await verifyTurnstile(text(formData, 'cf-turnstile-response'), ip))) {
    redirect('/daftar?error=verifikasi')
  }
  if (!(await consumeRateLimit(`daftar:${ip}`, 3, 60 * 60 * 1000)).allowed) {
    redirect('/daftar?error=limit')
  }

  const nama = text(formData, 'nama')
  const nim = text(formData, 'nim')
  const asalInstansi = text(formData, 'asalInstansi')
  const fakultas = text(formData, 'fakultas')
  const prodi = text(formData, 'prodi')
  const angkatan = text(formData, 'angkatan')
  const noWa = text(formData, 'noWa').replace(/\D/g, '')
  const email = text(formData, 'email').toLowerCase()
  const pengalaman = text(formData, 'pengalaman') === 'pernah' ? 'pernah' : 'baru'
  const sabukSaatIni = pengalaman === 'pernah' ? text(formData, 'sabukSaatIni') : ''
  const alamatAsal = text(formData, 'alamatAsal')
  const alamatDomisili = text(formData, 'alamatDomisili')
  const alasan = text(formData, 'alasan')
  const komitmen = formData.get('komitmen') === 'ya'

  const tahunIni = new Date().getFullYear()
  const alasanKata = alasan.split(/\s+/).filter(Boolean).length
  const angkatanValid =
    angkatan === '' || (/^\d{4}$/.test(angkatan) && Number(angkatan) >= 2000 && Number(angkatan) <= tahunIni + 1)
  const noWaValid = /^(08|628)\d{8,12}$/.test(noWa)

  const valid =
    /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ.'\- ]{2,99}$/.test(nama) &&
    (nim === '' || /^[A-Za-z0-9]{8,20}$/.test(nim)) &&
    asalInstansi.length >= 3 &&
    asalInstansi.length <= 150 &&
    (fakultas === '' || (fakultas.length >= 2 && fakultas.length <= 100)) &&
    (prodi === '' || (prodi.length >= 2 && prodi.length <= 100)) &&
    angkatanValid &&
    noWaValid &&
    validEmail(email) &&
    (pengalaman === 'baru' || SABUK_LEVELS.includes(sabukSaatIni)) &&
    alamatAsal.length >= 10 &&
    alamatAsal.length <= 300 &&
    alamatDomisili.length >= 10 &&
    alamatDomisili.length <= 300 &&
    alasan.length >= 40 &&
    alasan.length <= 1000 &&
    alasanKata >= 6 &&
    komitmen

  if (!valid) {
    redirect('/daftar?error=validasi')
  }

  const [existing, memberWithSameNim] = await Promise.all([
    prisma.registration.findFirst({
      where: {
        status: { in: ['PENDING', 'APPROVED'] },
        OR: [
          { email },
          { noWa },
          ...(nim ? [{ nim }] : []),
        ],
      },
      select: { id: true },
    }),
    nim
      ? prisma.member.findMany({ where: { nim }, select: { nama: true } })
      : Promise.resolve([]),
  ])
  const normalizedName = normalizeName(nama)
  const sameMemberIdentity = nim
    ? memberWithSameNim.some(member => normalizeName(member.nama) === normalizedName)
    : false
  if (existing || sameMemberIdentity) {
    redirect('/daftar?error=ganda')
  }

  await prisma.registration.create({
    data: {
      nama,
      nim,
      asalInstansi,
      fakultas,
      prodi,
      angkatan,
      noWa,
      email,
      baruPertamaKali: pengalaman === 'baru',
      sabukSaatIni,
      alamatAsal,
      alamatDomisili,
      alasan,
      komitmen: true,
    },
  })

  const cookieStore = await cookies()
  cookieStore.set('daftar_submitted', '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/daftar',
    maxAge: 15 * 60,
  })
  redirect('/daftar?success=1')
}
