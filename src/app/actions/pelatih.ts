'use server'

import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'



export async function createSessionAction(formData: FormData) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'PELATIH') {
    return { error: 'Akses ditolak' }
  }

  const tanggal = formData.get('tanggal') as string
  const lokasi = formData.get('lokasi') as string
  const generateQr = formData.get('generateQr') === 'on'

  if (!tanggal || !lokasi) {
    return { error: 'Semua kolom harus diisi' }
  }

  try {
    let qrToken = null
    let expiresAt = null

    if (generateQr) {
      qrToken = Math.random().toString(36).substring(2, 15) // simple random token
      const date = new Date(tanggal)
      date.setHours(date.getHours() + 4) // expires in 4 hours
      expiresAt = date
    }

    await prisma.trainingSession.create({
      data: {
        tanggal: new Date(tanggal),
        lokasi,
        qrToken,
        expiresAt,
        createdBy: session.user.id
      }
    })

    revalidatePath('/pelatih/sesi')
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: 'Gagal membuat sesi' }
  }
}
