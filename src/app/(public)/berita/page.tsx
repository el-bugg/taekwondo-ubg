import prisma from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { ArrowRight, ExternalLink, Newspaper, Search, X } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import MonthYearFilter from '@/components/MonthYearFilter'
import { formatTanggal } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { translateMany } from '@/lib/translate'

function excerpt(value: string, max = 160) {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'News',
        description: 'Latest news and updates about UKM Taekwondo Universitas Bumigora, including championship coverage from external sources.',
      }
    : {
        title: 'Berita',
        description: 'Berita dan kabar terbaru seputar UKM Taekwondo Universitas Bumigora, termasuk liputan kejuaraan dari sumber eksternal.',
      }
}

export default async function Berita({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tahun?: string; bulan?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()
  const tahun = /^\d{4}$/.test(params.tahun ?? '') ? params.tahun! : ''
  const bulan = /^(?:[1-9]|1[0-2])$/.test(params.bulan ?? '') ? params.bulan! : ''
  const lang = await getLang()
  const en = lang === 'en'

  const all = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ tanggalTerbit: 'desc' }, { createdAt: 'desc' }],
  })

  const yearOf = (item: (typeof all)[number]) => (item.tanggalTerbit ?? item.createdAt).getUTCFullYear()
  const monthOf = (item: (typeof all)[number]) => (item.tanggalTerbit ?? item.createdAt).getUTCMonth() + 1
  const years = Array.from(new Set(all.map(yearOf))).sort((a, b) => b - a)

  const needle = q.toLowerCase()
  const berita = all.filter(item => {
    if (tahun && String(yearOf(item)) !== tahun) return false
    if (tahun && bulan && String(monthOf(item)) !== bulan) return false
    if (!needle) return true
    return [item.judul, item.isi, item.kategori, item.sumberNama ?? '']
      .some(value => value.toLowerCase().includes(needle))
  })

  const [judulList, kategoriList, excerptList] = await Promise.all([
    translateMany(berita.map(item => item.judul), lang),
    translateMany(berita.map(item => item.kategori), lang),
    translateMany(berita.map(item => excerpt(item.isi)), lang),
  ])

  const activeFilter = Boolean(tahun || q)

  return (
    <div>
      <PageHero
        label={en ? 'News' : 'Berita'}
        title={en ? 'News & Latest Updates' : 'Berita & Kabar Terbaru'}
        description={
          en
            ? 'A collection of updates from UKM Taekwondo UBG, including championship coverage curated from external sources.'
            : 'Kumpulan kabar UKM Taekwondo UBG, termasuk berita kejuaraan yang dikurasi dari sumber eksternal.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd">
          <form method="get" role="search" className="mx-auto mb-4 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tkd-muted)]" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder={en ? 'Search news, category, or source…' : 'Cari berita, kategori, atau sumber…'}
                aria-label={en ? 'Search news' : 'Cari berita'}
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white py-3 pl-11 pr-10 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
              />
              {q && (
                <Link
                  href={tahun ? `/berita?tahun=${tahun}${bulan ? `&bulan=${bulan}` : ''}` : '/berita'}
                  aria-label={en ? 'Clear search' : 'Hapus pencarian'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-ink)]"
                >
                  <X className="h-4 w-4" />
                </Link>
              )}
            </div>
            {tahun && <input type="hidden" name="tahun" value={tahun} />}
            {tahun && bulan && <input type="hidden" name="bulan" value={bulan} />}
            <button type="submit" className="btn-primary !py-3">{en ? 'Search' : 'Cari'}</button>
          </form>

          <div className="mx-auto max-w-2xl">
            <MonthYearFilter years={years} active={{ tahun: tahun || undefined, bulan: bulan || undefined }} lang={lang} />
          </div>

          {(q || tahun) && (
            <p className="mb-6 text-center text-sm text-[var(--tkd-muted)]">
              {berita.length} {en ? (berita.length === 1 ? 'result' : 'results') : 'hasil'}
              {q && <> {en ? 'for' : 'untuk'} <strong className="text-[var(--tkd-ink)]">&ldquo;{q}&rdquo;</strong></>}
              {tahun && !q && <> {en ? 'in' : 'pada'} <strong className="text-[var(--tkd-ink)]">{tahun}</strong></>}
            </p>
          )}

          {berita.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">
              {activeFilter
                ? en
                  ? 'No news matches your filter.'
                  : 'Tidak ada berita yang cocok dengan pencarian Anda.'
                : en
                  ? 'No published news yet.'
                  : 'Belum ada berita yang dipublikasikan.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {berita.map((item, index) => (
                <Reveal key={item.id} delay={index * 60}>
                  <Link href={`/berita/${item.slug}`} className="card-surface card-hover group flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--tkd-primary)]">
                      {item.gambarUrl ? (
                        <Image src={item.gambarUrl} alt={judulList[index]} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                      ) : (
                        <span className="grid h-full w-full place-items-center text-[var(--tkd-gold-light)]"><Newspaper className="h-9 w-9" /></span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.66rem] font-semibold text-[var(--tkd-gold-ink)]">{kategoriList[index]}</span>
                        <span className="text-xs text-[var(--tkd-muted)]">
                          {formatTanggal(item.tanggalTerbit ?? item.createdAt, lang)}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-semibold leading-snug text-[var(--tkd-ink)] transition-colors group-hover:text-[var(--tkd-primary)]">{judulList[index]}</h2>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{excerptList[index]}</p>
                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)]">
                          {en ? 'Read more' : 'Baca selengkapnya'}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                        {item.sumberNama && (
                          <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium text-[var(--tkd-muted)]">
                            <ExternalLink className="h-3 w-3" /> {item.sumberNama}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
