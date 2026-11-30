import prisma from '@/lib/prisma'
import type { SiteSettings } from '@/lib/site-setting-values'

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany()
  return Object.fromEntries(rows.map(({ key, value }) => [key, value]))
}
