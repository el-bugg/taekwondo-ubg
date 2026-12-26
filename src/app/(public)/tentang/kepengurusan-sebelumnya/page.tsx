import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, History } from 'lucide-react'
import prisma from '@/lib/prisma'
import { groupOfficersByPeriod } from '@/lib/officers'
import PageHero from '@/components/PageHero'
import OrgChart, { type OfficerChartItem } from '@/components/OrgChart'
import { getLang } from '@/lib/lang-server';
import { periodeLabel } from '@/lib/i18n'
import { translateMany } from '@/lib/translate'
import { maskNim } from '@/lib/privacy'

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'Previous Boards',
        description: 'Archive of UKM Taekwondo Universitas Bumigora boards from period to period, ordered from newest to oldest.',
      }
    : {
        title: 'Kepengurusan Sebelumnya',
        description: 'Arsip kepengurusan UKM Taekwondo Universitas Bumigora dari periode ke periode, diurutkan dari yang terbaru hingga yang paling lama.',
      }
}

async function translateOfficers(officers: OfficerChartItem[], lang: 'id' | 'en') {
  const jabatan = await translateMany(officers.map(o => o.jabatan), lang)
  return officers.map((officer, index) => ({ ...officer, nim: maskNim(officer.nim) || null, jabatanAsli: officer.jabatanAsli ?? officer.jabatan, jabatan: jabatan[index] || officer.jabatan }))
}

export default async function KepengurusanSebelumnya() {
  const [officers, lang] = await Promise.all([
    prisma.officer.findMany({ orderBy: { urutan: 'asc' } }),
    getLang(),
  ])
  const en = lang === 'en'
  const groups = groupOfficersByPeriod(officers)
  const arsipRaw = groups.slice(1)
  const arsip = await Promise.all(arsipRaw.map(async group => ({ ...group, officers: await translateOfficers(group.officers, lang) })))

  return (
    <div>
      <PageHero
        label={en ? 'Archive' : 'Arsip'}
        title={en ? 'Previous Boards' : 'Kepengurusan Sebelumnya'}
        description={
          en
            ? 'The history of UKM Taekwondo Universitas Bumigora boards from period to period — newest at the top, oldest at the bottom.'
            : 'Jejak kepengurusan UKM Taekwondo Universitas Bumigora dari periode ke periode — periode terbaru di atas, periode paling lama di bawah.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd max-w-6xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/tentang"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-4 py-2 text-sm font-semibold text-[var(--tkd-primary)] transition hover:border-[var(--tkd-primary)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {en ? 'Back to About' : 'Kembali ke Tentang'}
            </Link>
            {arsip.length > 0 && (
              <p className="text-xs text-[var(--tkd-muted)]">
                {en
                  ? `${arsip.length} archived periods · sorted from newest to oldest`
                  : `${arsip.length} periode terarsip · diurutkan dari yang terbaru ke yang paling lama`}
              </p>
            )}
          </div>

          {arsip.length === 0 ? (
            <div className="card-surface px-6 py-16 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                <History className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-4 font-semibold text-[var(--tkd-ink)]">
                {en ? 'No previous board periods yet.' : 'Belum ada kepengurusan periode sebelumnya.'}
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-[var(--tkd-muted)]">
                {en
                  ? 'The archive fills automatically when a new board is recorded and the old period is kept on the officers page.'
                  : 'Arsip akan terisi otomatis ketika kepengurusan baru dicatat dan periode lama tersimpan di halaman pengurus.'}
              </p>
            </div>
          ) : (
            arsip.map(group => (
              <section key={group.periode} className="card-surface mb-6 p-5 sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tkd-line)] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                      <History className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-muted)]">{en ? 'Period' : 'Periode'}</p>
                      <h2 className="text-lg font-bold text-[var(--tkd-ink)] sm:text-xl">{periodeLabel(group.periode, lang)}</h2>
                    </div>
                  </div>
                  <span className="chip chip-muted">
                    {group.officers.length} {en ? (group.officers.length === 1 ? 'officer' : 'officers') : 'pengurus'}
                  </span>
                </div>
                <div className="org-stage is-visible">
                  <div className="overflow-x-auto pb-2">
                    <OrgChart officers={group.officers} showPeriod={false} className="min-w-0 py-2" lang={lang} />
                  </div>
                </div>
              </section>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
