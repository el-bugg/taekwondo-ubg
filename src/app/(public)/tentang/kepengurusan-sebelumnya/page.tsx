import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, History } from 'lucide-react'
import prisma from '@/lib/prisma'
import { groupOfficersByPeriod } from '@/lib/officers'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import OrgChart from '@/components/OrgChart'

export const metadata: Metadata = {
  title: 'Kepengurusan Sebelumnya',
  description: 'Arsip kepengurusan UKM Taekwondo Universitas Bumigora dari periode ke periode, diurutkan dari yang terbaru hingga yang paling lama.',
}

export default async function KepengurusanSebelumnya() {
  const officers = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })
  const groups = groupOfficersByPeriod(officers)
  const arsip = groups.slice(1)

  return (
    <div>
      <PageHero
        label="Arsip"
        title="Kepengurusan Sebelumnya"
        description="Jejak kepengurusan UKM Taekwondo Universitas Bumigora dari periode ke periode — periode terbaru di atas, periode paling lama di bawah."
      />

      <section className="section-shell">
        <div className="container-tkd max-w-6xl">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/tentang"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-4 py-2 text-sm font-semibold text-[var(--tkd-primary)] transition hover:border-[var(--tkd-primary)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Kembali ke Tentang
              </Link>
              {arsip.length > 0 && (
                <p className="text-xs text-[var(--tkd-muted)]">
                  {arsip.length} periode terarsip · diurutkan dari yang terbaru ke yang paling lama
                </p>
              )}
            </div>
          </Reveal>

          {arsip.length === 0 ? (
            <div className="card-surface px-6 py-16 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                <History className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-4 font-semibold text-[var(--tkd-ink)]">Belum ada kepengurusan periode sebelumnya.</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-[var(--tkd-muted)]">
                Arsip akan terisi otomatis ketika kepengurusan baru dicatat dan periode lama tersimpan di halaman pengurus.
              </p>
            </div>
          ) : (
            arsip.map(group => (
              <Reveal key={group.periode}>
                <section className="card-surface mb-6 p-5 sm:p-8">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tkd-line)] pb-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                        <History className="h-4 w-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-muted)]">Periode</p>
                        <h2 className="text-lg font-bold text-[var(--tkd-ink)] sm:text-xl">{group.periode}</h2>
                      </div>
                    </div>
                    <span className="chip chip-muted">{group.officers.length} pengurus</span>
                  </div>
                  <Reveal className="org-stage">
                    <div className="overflow-x-auto pb-2">
                      <OrgChart officers={group.officers} showPeriod={false} className="min-w-[20rem] py-2" />
                    </div>
                  </Reveal>
                </section>
              </Reveal>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
