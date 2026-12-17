import prisma from '@/lib/prisma'

const LOG_RETENTION_DAYS = 180
const CLEANUP_KEY = '_last_cleanup_at'
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000

export async function pruneOldLogsIfDue() {
  try {
    const last = await prisma.siteSetting.findUnique({ where: { key: CLEANUP_KEY } })
    if (last && Date.now() - new Date(last.value).getTime() < CLEANUP_INTERVAL_MS) return

    const now = Date.now()
    const logCutoff = new Date(now - LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000)
    await prisma.activityLog.deleteMany({ where: { waktu: { lt: logCutoff } } })
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date(now - 24 * 60 * 60 * 1000) } } })

    const stamp = new Date(now).toISOString()
    await prisma.siteSetting.upsert({
      where: { key: CLEANUP_KEY },
      update: { value: stamp },
      create: { key: CLEANUP_KEY, value: stamp },
    })
  } catch {
    // Pembersihan tidak boleh menggagalkan login atau halaman admin.
  }
}
