import prisma from '@/lib/prisma'

export async function logActivity(userId: string | null, aksi: string, detail?: string) {
  try {
    await prisma.activityLog.create({
      data: { userId, aksi, detail: detail?.slice(0, 500) },
    })
  } catch {
    // Audit log tidak boleh menggagalkan aksi utama.
  }
}
