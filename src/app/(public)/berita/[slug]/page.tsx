import prisma from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, CalendarDays, ExternalLink, Tag } from 'lucide-react'
import { formatTanggal } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { translateText } from '@/lib/translate'

function excerpt(value: string, max = 160) {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const lang = await getLang()
  const en = lang === 'en'
  const artikel = await prisma.news.findUnique({ where: { slug, status: 'PUBLISHED' } })
  if (!artikel) return { title: en ? 'News not found' : 'Berita tidak ditemukan' }

  const [judul, isi] = await Promise.all([
    translateText(artikel.judul, lang),
    translateText(artikel.isi, lang),
  ])
  const description = excerpt(isi)
  const title = judul || artikel.judul
  return {
    title,
    description,
    alternates: { canonical: `/berita/${artikel.slug}` },
    openGraph: {
      type: 'article',
      title,
      description,
      images: artikel.gambarUrl
        ? [artikel.gambarUrl]
        : [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Taekwondo UBG' }],
      publishedTime: artikel.tanggalTerbit?.toISOString(),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: artikel.gambarUrl ? [artikel.gambarUrl] : ['/og-image.png'],
    },
  }
}

export default async function BeritaDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lang = await getLang()
  const en = lang === 'en'
  const artikel = await prisma.news.findUnique({ where: { slug, status: 'PUBLISHED' } })
  if (!artikel) notFound()

  const [judul, isi, kategori] = await Promise.all([
    translateText(artikel.judul, lang),
    translateText(artikel.isi, lang),
    translateText(artikel.kategori, lang),
  ])

  return (
    <div>
      <section className="relative overflow-hidden bg-[var(--tkd-primary-dark)] py-14 text-white sm:py-16">
        <div className="container-tkd relative z-10 max-w-3xl">
          <Link href="/berita" className="inline-flex items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" /> {en ? 'Back to News' : 'Kembali ke Berita'}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/75">
            <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em] text-[var(--tkd-gold-light)]">
              <Tag className="h-3.5 w-3.5" />{kategori}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatTanggal(artikel.tanggalTerbit ?? artikel.createdAt, lang)}
            </span>
          </div>
          <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight sm:text-4xl">{judul}</h1>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-[var(--tkd-gold)]" aria-hidden="true" />
      </section>

      <section className="section-shell">
        <div className="container-tkd max-w-3xl">
          <div className="card-surface overflow-hidden">
            {artikel.gambarUrl && (
              <div className="relative aspect-[16/9] w-full bg-[var(--tkd-primary-tint)]">
                <Image src={artikel.gambarUrl} alt={judul} fill className="object-cover" unoptimized priority />
              </div>
            )}
            <div className="p-6 sm:p-10">
              <div className="whitespace-pre-wrap text-[0.95rem] leading-relaxed text-[var(--tkd-muted)]">
                {isi}
              </div>

              {artikel.sumberUrl && (
                <div className="mt-8 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--tkd-gold-ink)]">{en ? 'Source' : 'Sumber'}</p>
                  <a
                    href={artikel.sumberUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)] hover:text-[var(--tkd-gold-ink)]"
                  >
                    {artikel.sumberNama || (en ? 'Open original source' : 'Buka sumber asli')}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <p className="mt-1 text-xs text-[var(--tkd-muted)]">
                    {en
                      ? 'This content is curated from an external source. Visit the link to read the full report.'
                      : 'Konten ini dikurasi dari sumber eksternal. Kunjungi tautan untuk membaca laporan lengkap.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          <Link href="/berita" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)] transition-colors hover:text-[var(--tkd-gold-ink)]">
            <ArrowLeft className="h-4 w-4" /> {en ? 'See other news' : 'Lihat berita lainnya'}
          </Link>
        </div>
      </section>
    </div>
  )
}
