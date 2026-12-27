import prisma from '@/lib/prisma'
import type { SiteSettings } from '@/lib/site-setting-values'

const retiredKeys = new Set(['carrd_url', 'link_carrd'])

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany()
  return Object.fromEntries(
    rows.filter(({ key }) => !retiredKeys.has(key)).map(({ key, value }) => [key, value]),
  )
}
