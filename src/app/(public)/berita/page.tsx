import prisma from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ExternalLink, Newspaper, Search, X } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

function excerpt(value: string, max = 160) {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text
}

export const metadata = {
  title: 'Berita',
  description: 'Berita dan kabar terbaru seputar UKM Taekwondo Universitas Bumigora, termasuk liputan kejuaraan dari sumber eksternal.',
}

export default async function Berita({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()

  const berita = await prisma.news.findMany({
    where: {
      status: 'PUBLISHED',
      ...(q
        ? {
            OR: [
              { judul: { contains: q } },
              { isi: { contains: q } },
              { kategori: { contains: q } },
              { sumberNama: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ tanggalTerbit: 'desc' }, { createdAt: 'desc' }],
  })

  return (
    <div>
      <PageHero
        label="Berita"
        title="Berita & Kabar Terbaru"
        description="Kumpulan kabar UKM Taekwondo UBG, termasuk berita kejuaraan yang dikurasi dari sumber eksternal."
      />

      <section className="section-shell">
        <div className="container-tkd">
          <form method="get" role="search" className="mx-auto mb-10 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tkd-muted)]" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Cari berita, kategori, atau sumber…"
                aria-label="Cari berita"
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white py-3 pl-11 pr-10 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
              />
              {q && (
                <Link href="/berita" aria-label="Hapus pencarian" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-ink)]">
                  <X className="h-4 w-4" />
                </Link>
              )}
            </div>
            <button type="submit" className="btn-primary !py-3">Cari</button>
          </form>

          {q && (
            <p className="mb-6 text-center text-sm text-[var(--tkd-muted)]">
              {berita.length} hasil untuk <strong className="text-[var(--tkd-ink)]">&ldquo;{q}&rdquo;</strong>
            </p>
          )}

          {berita.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">
              {q ? 'Tidak ada berita yang cocok dengan pencarian Anda.' : 'Belum ada berita yang dipublikasikan.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {berita.map((item, index) => (
                <Reveal key={item.id} delay={index * 60}>
                  <Link href={`/berita/${item.slug}`} className="card-surface card-hover group flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--tkd-primary)]">
                      {item.gambarUrl ? (
                        <Image src={item.gambarUrl} alt={item.judul} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                      ) : (
                        <span className="grid h-full w-full place-items-center text-[var(--tkd-gold-light)]"><Newspaper className="h-9 w-9" /></span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.66rem] font-semibold text-[var(--tkd-gold-ink)]">{item.kategori}</span>
                        <span className="text-xs text-[var(--tkd-muted)]">
                          {item.tanggalTerbit?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-semibold leading-snug text-[var(--tkd-ink)] transition-colors group-hover:text-[var(--tkd-primary)]">{item.judul}</h2>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{excerpt(item.isi)}</p>
                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)]">
                          Baca selengkapnya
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
