import prisma from '@/lib/prisma'
import Link from 'next/link'
import { Images } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import GalleryCarousel, { type GalleryAlbum } from '@/components/GalleryCarousel'
import GalleryFilter, { type GalleryFilterState } from '@/components/GalleryFilter'

const bulanNama = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

type DateParts = { year: number; month: number; day: number }

function partsOf(date: Date): DateParts {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }
}

function parseFilter(raw: string | undefined, min: number, max: number) {
  if (!raw) return null
  const value = Number(raw)
  return Number.isInteger(value) && value >= min && value <= max ? value : null
}

export const metadata = {
  title: 'Galeri',
  description: 'Dokumentasi latihan, kejuaraan, dan kegiatan UKM Taekwondo Universitas Bumigora.',
}

export default async function Galeri({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string; bulan?: string; tanggal?: string }>
}) {
  const params = await searchParams
  const fTahun = parseFilter(params.tahun, 1900, 2100)
  const fBulan = parseFilter(params.bulan, 1, 12)
  const fTanggal = parseFilter(params.tanggal, 1, 31)

  const rawPosts = await prisma.galleryPost.findMany({
    include: { items: { orderBy: [{ urutan: 'asc' }, { createdAt: 'asc' }] } },
    orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }],
  })

  const albums: GalleryAlbum[] = rawPosts
    .filter(post => post.items.some(item => item.fotoUrl || item.videoUrl))
    .map(post => ({
      id: post.id,
      caption: post.caption,
      tanggal: post.tanggal.toISOString(),
      ratio: post.ratio,
      items: post.items
        .filter(item => item.fotoUrl || item.videoUrl)
        .map(item => ({
          id: item.id,
          fotoUrl: item.fotoUrl,
          videoUrl: item.videoUrl,
          ratio: item.ratio,
          width: item.width,
          height: item.height,
        })),
    }))

  const withParts = albums.map(album => ({ album, parts: partsOf(new Date(album.tanggal)) }))
  const filtered = withParts.filter(
    ({ parts }) =>
      (!fTahun || parts.year === fTahun) &&
      (!fBulan || parts.month === fBulan) &&
      (!fTanggal || parts.day === fTanggal),
  )

  const years = [...new Set(withParts.map(entry => entry.parts.year))].sort((a, b) => b - a)
  const inYear = withParts.filter(entry => !fTahun || entry.parts.year === fTahun)
  const months = [...new Set(inYear.map(entry => entry.parts.month))]
    .sort((a, b) => a - b)
    .map(value => ({ value, label: bulanNama[value - 1] }))
  const inMonth = inYear.filter(entry => !fBulan || entry.parts.month === fBulan)
  const days = [...new Set(inMonth.map(entry => entry.parts.day))].sort((a, b) => a - b)

  const active: GalleryFilterState = {
    tahun: fTahun ? String(fTahun) : undefined,
    bulan: fBulan ? String(fBulan) : undefined,
    tanggal: fTanggal ? String(fTanggal) : undefined,
  }
  const hasActiveFilter = Boolean(fTahun || fBulan || fTanggal)

  return (
    <div>
      <PageHero
        label="Galeri"
        title="Momen di Matras"
        description="Dokumentasi latihan, kejuaraan, dan kebersamaan anggota Taekwondo UBG."
      />

      <section className="section-shell">
        <div className="container-tkd">
          {albums.length === 0 ? (
            <div className="card-surface flex flex-col items-center gap-3 py-16 text-center text-[var(--tkd-muted)]">
              <Images className="h-8 w-8 text-[var(--tkd-primary)]" />
              <p>Galeri belum memiliki foto atau video. Dokumentasi akan tampil di sini setelah diunggah pengurus.</p>
            </div>
          ) : (
            <>
              <GalleryFilter years={years} months={months} days={days} active={active} />

              <p className="mb-6 text-sm text-[var(--tkd-muted)]">
                {hasActiveFilter
                  ? `Menampilkan ${filtered.length} dari ${albums.length} kartu dokumentasi.`
                  : `${albums.length} kartu dokumentasi, terbaru di atas.`}
              </p>

              {filtered.length === 0 ? (
                <div className="card-surface flex flex-col items-center gap-3 px-6 py-14 text-center">
                  <p className="font-semibold text-[var(--tkd-ink)]">Belum ada media untuk filter ini.</p>
                  <p className="max-w-md text-sm text-[var(--tkd-muted)]">Coba pilih tahun, bulan, atau tanggal lain, atau tampilkan semua dokumentasi.</p>
                  <Link href="/galeri" className="btn-outline btn-sm mt-1">Tampilkan semua</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map(({ album }, index) => (
                    <Reveal key={album.id} delay={Math.min(index * 60, 240)}>
                      <GalleryCarousel album={album} />
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
