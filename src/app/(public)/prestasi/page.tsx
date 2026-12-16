import { Trophy } from 'lucide-react'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

export default async function Prestasi() {
  const prestasi = await prisma.achievement.findMany({ orderBy: { tahun: 'desc' } })
  const tahunList = [...new Set(prestasi.map(p => p.tahun))].sort((a, b) => b - a)

  return (
    <div>
      <PageHero
        label="Prestasi"
        title="Prestasi UKM"
        description="Merayakan pencapaian para atlet Taekwondo UBG dari berbagai kejuaraan."
      />

      <section className="section-shell">
        <div className="container-tkd">
          {prestasi.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">Belum ada data prestasi.</div>
          ) : (
            <>
              {tahunList.map(tahun => (
                <div key={tahun} className="mb-14 last:mb-0">
                  <h2 className="mb-6 flex items-center gap-3">
                    <span className="rounded-full bg-[var(--tkd-primary)] px-4 py-1.5 text-sm font-semibold text-white">{tahun}</span>
                    <span className="h-px flex-1 bg-[var(--tkd-line)]" />
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {prestasi.filter(p => p.tahun === tahun).map((item, index) => (
                      <Reveal key={item.id} delay={index * 60}>
                        <div className="card-surface card-hover group h-full border-l-[3px] border-l-[var(--tkd-gold)] p-5">
                          <div className="flex items-start gap-4">
                            {item.fotoUrl ? (
                              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[var(--tkd-primary-tint)]">
                                <Image src={item.fotoUrl} alt={item.namaAtlet} fill className="object-cover transition-transform duration-500 group-hover:scale-110" unoptimized />
                              </div>
                            ) : (
                              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                                <Trophy className="h-6 w-6 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold leading-snug text-[var(--tkd-ink)] transition-colors duration-300 group-hover:text-[var(--tkd-primary)]">{item.judul}</h3>
                              <p className="mt-1 text-sm text-[var(--tkd-muted)]">{item.kejuaraan}</p>
                              <p className="mt-1 text-sm font-medium text-[var(--tkd-primary)]">{item.namaAtlet}</p>
                              <span className="mt-2 inline-block rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.65rem] font-medium text-[var(--tkd-gold-ink)]">{item.kategori}</span>
                            </div>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
