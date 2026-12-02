import prisma from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Newspaper } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

export default async function Berita() {
  const berita = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { tanggalTerbit: 'desc' }
  })

  return (
    <div>
      <PageHero
        label="Berita"
        title="Berita & Artikel"
        description="Informasi terbaru seputar kegiatan dan prestasi Taekwondo UBG."
      />

      <section className="section-shell">
        <div className="container-tkd">
          {berita.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">Belum ada berita yang dipublikasikan.</div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {berita.map((item, index) => (
                <Reveal key={item.id} delay={index * 60}>
                  <Link href={`/berita/${item.slug}`} className="card-surface card-hover group flex h-full flex-col overflow-hidden">
                    <div className="relative h-44 overflow-hidden bg-[var(--tkd-primary)]">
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
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{item.isi}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)]">
                        Baca selengkapnya
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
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
