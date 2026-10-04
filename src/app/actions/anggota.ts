'use server'

import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { saveUpload } from '@/lib/storage'
import { revalidatePath } from 'next/cache'

export async function uploadBuktiBayar(formData: FormData) {
    // Uses session.user.id, never accepts userId from form
    const sessionUser = await requireRole('ANGGOTA', 'PELATIH', 'ADMIN')
    const userId = sessionUser.id

    const file = formData.get('bukti') as File
    const paymentId = formData.get('paymentId') as string

    if (!file || file.size === 0) {
        return { error: 'File bukti tidak boleh kosong.' }
    }

    try {
        const buktiUrl = await saveUpload(file)

        await prisma.duesPayment.update({
            where: { id: paymentId, userId }, // ensure ownership
            data: { buktiUrl, status: 'MENUNGGU' }
        })

        revalidatePath('/anggota/iuran')
        return { success: true }
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Gagal mengunggah file.'
        return { error: message }
    }
}

export async function submitAbsensiManual(token: string) {
    const sessionUser = await requireRole('ANGGOTA', 'PELATIH', 'ADMIN')
    const userId = sessionUser.id

    const session = await prisma.trainingSession.findFirst({
        where: { qrToken: token }
    })

    if (!session) return { error: 'Token tidak valid.' }
    if (session.expiresAt && session.expiresAt < new Date()) {
        return { error: 'Token sudah kedaluwarsa.' }
    }

    // Check if already attended
    const existing = await prisma.attendance.findFirst({
        where: { sessionId: session.id, userId }
    })
    if (existing) return { error: 'Kamu sudah melakukan absensi untuk sesi ini.' }

    await prisma.attendance.create({
        data: {
            sessionId: session.id,
            userId,
            metode: 'QR',
        }
    })

    revalidatePath('/anggota/absensi')
    return { success: true, message: 'Absensi berhasil dicatat!' }
}
