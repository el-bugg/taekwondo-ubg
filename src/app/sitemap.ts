import type { MetadataRoute } from 'next'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'http://localhost:3000'

const routes = ['', '/tentang', '/tentang/kepengurusan-sebelumnya', '/jadwal', '/prestasi', '/berita', '/galeri', '/kontak', '/daftar']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = routes.map(route => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: (route === '' || route === '/berita' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
    priority: route === '' ? 1 : 0.7,
  }))

  try {
    const news = await prisma.news.findMany({
      where: { status: 'PUBLISHED', tanggalTerbit: { not: null } },
      select: { slug: true, tanggalTerbit: true, createdAt: true },
      orderBy: { tanggalTerbit: 'desc' },
      take: 500,
    })

    return [
      ...staticRoutes,
      ...news.map(item => ({
        url: `${baseUrl}/berita/${item.slug}`,
        lastModified: item.tanggalTerbit || item.createdAt,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
    ]
  } catch {
    return staticRoutes
  }
}
