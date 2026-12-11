'use server'

import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export async function submitContactAction(formData: FormData) {
  if (text(formData, 'website')) {
    redirect('/kontak?success=1')
  }

  const nama = text(formData, 'nama')
  const email = text(formData, 'email').toLowerCase()
  const pesan = text(formData, 'pesan')

  if (nama.length < 3 || nama.length > 100 || !validEmail(email) || pesan.length < 10 || pesan.length > 2000) {
    redirect('/kontak?error=validasi')
  }

  await prisma.contactMessage.create({ data: { nama, email, pesan } })
  redirect('/kontak?success=1')
}

import { SABUK_LEVELS } from '@/lib/taekwondo'

export async function submitRegistrationAction(formData: FormData) {
  if (text(formData, 'website')) {
    redirect('/daftar?success=1')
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

  const valid =
    nama.length >= 3 &&
    nama.length <= 100 &&
    (nim === '' || (nim.length >= 5 && nim.length <= 30)) &&
    asalInstansi.length >= 3 &&
    asalInstansi.length <= 150 &&
    (fakultas === '' || (fakultas.length >= 2 && fakultas.length <= 100)) &&
    (prodi === '' || (prodi.length >= 2 && prodi.length <= 100)) &&
    (angkatan === '' || /^\d{4}$/.test(angkatan)) &&
    noWa.length >= 9 &&
    noWa.length <= 15 &&
    validEmail(email) &&
    (pengalaman === 'baru' || SABUK_LEVELS.includes(sabukSaatIni)) &&
    alamatAsal.length >= 5 &&
    alamatAsal.length <= 300 &&
    alamatDomisili.length >= 5 &&
    alamatDomisili.length <= 300 &&
    alasan.length >= 10 &&
    alasan.length <= 1000 &&
    komitmen

  if (!valid) {
    redirect('/daftar?error=validasi')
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

  redirect('/daftar?success=1')
}
