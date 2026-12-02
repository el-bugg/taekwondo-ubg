import prisma from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, Tag } from 'lucide-react'

export default async function BeritaDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const artikel = await prisma.news.findUnique({ where: { slug, status: 'PUBLISHED' } })
  if (!artikel) notFound()

  return (
    <div>
      <section className="hero-gradient hero-texture border-b border-[var(--tkd-primary-dark)] py-14 text-white sm:py-16">
        <div className="container-tkd max-w-3xl">
          <Link href="/berita" className="inline-flex items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Berita
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/75">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-semibold text-[var(--tkd-gold-light)]">
              <Tag className="h-3.5 w-3.5" />{artikel.kategori}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              {artikel.tanggalTerbit?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
          <h1 className="mt-4 font-heading text-3xl leading-tight sm:text-4xl">{artikel.judul}</h1>
        </div>
      </section>

      <section className="section-shell">
        <div className="container-tkd max-w-3xl">
          <div className="card-surface overflow-hidden">
            {artikel.gambarUrl && (
              <div className="relative h-64 w-full bg-[var(--tkd-primary-tint)] sm:h-80">
                <Image src={artikel.gambarUrl} alt={artikel.judul} fill className="object-cover" unoptimized priority />
              </div>
            )}
            <div className="p-6 sm:p-10">
              <div className="whitespace-pre-wrap text-[0.95rem] leading-relaxed text-[var(--tkd-muted)]">
                {artikel.isi}
              </div>
            </div>
          </div>

          <Link href="/berita" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)] transition-colors hover:text-[var(--tkd-gold-ink)]">
            <ArrowLeft className="h-4 w-4" /> Lihat berita lainnya
          </Link>
        </div>
      </section>
    </div>
  )
}
