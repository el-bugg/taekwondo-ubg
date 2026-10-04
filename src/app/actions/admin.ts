'use server'

import { PrismaClient } from "@prisma/client"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

export async function approveRegistration(id: string) {
  const reg = await prisma.registration.findUnique({ where: { id } })
  if (!reg || reg.status !== 'PENDING') return { error: 'Invalid registration' }

  const passwordHash = await bcrypt.hash(reg.nim, 10)

  await prisma.$transaction(async (tx) => {
    // 1. Update status
    await tx.registration.update({
      where: { id },
      data: { status: 'APPROVED' }
    })

    // 2. Create User and MemberProfile
    await tx.user.create({
      data: {
        nama: reg.nama,
        email: reg.email,
        nim: reg.nim,
        passwordHash,
        role: 'ANGGOTA',
        profile: {
          create: {
            fakultas: reg.fakultas,
            prodi: reg.prodi,
            angkatan: reg.angkatan,
            noWa: reg.noWa,
            sabukSaatIni: reg.sabukSaatIni,
          }
        }
      }
    })
  })

  revalidatePath('/admin/pendaftaran')
  return { success: true }
}

export async function rejectRegistration(id: string) {
  await prisma.registration.update({
    where: { id },
    data: { status: 'REJECTED' }
  })
  revalidatePath('/admin/pendaftaran')
  return { success: true }
}
