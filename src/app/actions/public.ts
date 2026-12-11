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

const SABUK = ['Putih', 'Kuning', 'Hijau', 'Biru', 'Merah', 'Hitam']

export async function submitRegistrationAction(formData: FormData) {
  if (text(formData, 'website')) {
    redirect('/daftar?success=1')
  }

  const nama = text(formData, 'nama')
  const nim = text(formData, 'nim')
  const fakultas = text(formData, 'fakultas')
  const prodi = text(formData, 'prodi')
  const angkatan = text(formData, 'angkatan')
  const noWa = text(formData, 'noWa').replace(/\D/g, '')
  const email = text(formData, 'email').toLowerCase()
  const sabukSaatIni = text(formData, 'sabukSaatIni')
  const alasan = text(formData, 'alasan')

  const valid =
    nama.length >= 3 &&
    nama.length <= 100 &&
    nim.length >= 5 &&
    nim.length <= 30 &&
    fakultas.length >= 2 &&
    prodi.length >= 2 &&
    /^\d{4}$/.test(angkatan) &&
    noWa.length >= 9 &&
    noWa.length <= 15 &&
    validEmail(email) &&
    SABUK.includes(sabukSaatIni) &&
    alasan.length >= 10 &&
    alasan.length <= 1000

  if (!valid) {
    redirect('/daftar?error=validasi')
  }

  await prisma.registration.create({
    data: { nama, nim, fakultas, prodi, angkatan, noWa, email, sabukSaatIni, alasan },
  })

  redirect('/daftar?success=1')
}
