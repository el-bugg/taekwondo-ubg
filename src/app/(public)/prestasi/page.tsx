import { Trophy, AtSign, CalendarDays, Medal } from 'lucide-react'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import MonthYearFilter from '@/components/MonthYearFilter'
import { formatTanggal } from '@/lib/i18n'
import { getLang } from '@/lib/lang-server'
import { translateMany } from '@/lib/translate'

type AchievementRow = {
  id: string
  judul: string
  kejuaraan: string
  kategori: string
  namaAtlet: string
  nim: string | null
  jurusan: string | null
  instagram: string | null
  tahun: number
  tanggal: Date | null
  fotoUrl: string | null
}

function rankOf(judul: string) {
  const match = judul.match(/^Juara\s*([123])\b/i)
  return match ? Number(match[1]) : 0
}

function prodiLabel(value: string | null) {
  return value ? value.replace(/^(S1|D3|Profesi)\s+/i, '') : ''
}

const MEDAL_STYLES: Record<number, { id: string; en: string; bar: string; badge: string }> = {
  1: {
    id: 'Juara 1',
    en: '1st Place',
    bar: 'bg-gradient-to-r from-[#F2D488] via-[#D4A437] to-[#A9771B]',
    badge: 'border-[#E6C675] bg-[#FBF4DF] text-[#7A5A12]',
  },
  2: {
    id: 'Juara 2',
    en: '2nd Place',
    bar: 'bg-gradient-to-r from-[#D6DEE9] via-[#A9B6C8] to-[#7F8FA6]',
    badge: 'border-[#C9D2E0] bg-[#F1F4F9] text-[#475569]',
  },
  3: {
    id: 'Juara 3',
    en: '3rd Place',
    bar: 'bg-gradient-to-r from-[#EAC3A5] via-[#C99063] to-[#9A6339]',
    badge: 'border-[#E0B79A] bg-[#F9EEE5] text-[#7A4727]',
  },
}

export default async function Prestasi({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string; bulan?: string }>
}) {
  const params = await searchParams
  const tahunFilter = /^\d{4}$/.test(params.tahun ?? '') ? params.tahun! : ''
  const bulanFilter = /^(?:[1-9]|1[0-2])$/.test(params.bulan ?? '') ? params.bulan! : ''
  const lang = await getLang()
  const en = lang === 'en'

  const all = await prisma.achievement.findMany({
    orderBy: [{ tanggal: 'desc' }, { tahun: 'desc' }, { judul: 'asc' }],
  })

  const yearOf = (item: AchievementRow) => (item.tanggal ? item.tanggal.getUTCFullYear() : item.tahun)
  const monthOf = (item: AchievementRow) => (item.tanggal ? item.tanggal.getUTCMonth() + 1 : null)
  const years = Array.from(new Set(all.map(yearOf))).sort((a, b) => b - a)

  const prestasi = all.filter(item => {
    if (tahunFilter && String(yearOf(item)) !== tahunFilter) return false
    if (tahunFilter && bulanFilter && String(monthOf(item) ?? '') !== bulanFilter) return false
    return true
  })
  const tahunList = Array.from(new Set(prestasi.map(yearOf))).sort((a, b) => b - a)

  const rawDetail = (item: AchievementRow) =>
    rankOf(item.judul) ? item.judul.replace(/^Juara\s*[123]\b\s*/i, '').trim() : item.judul

  const [detailList, kejuaraanList, kategoriList] = await Promise.all([
    translateMany(prestasi.map(rawDetail), lang),
    translateMany(prestasi.map(item => item.kejuaraan), lang),
    translateMany(prestasi.map(item => item.kategori), lang),
  ])
  const detailById = new Map(prestasi.map((item, index) => [item.id, detailList[index] || rawDetail(item)]))
  const kejuaraanById = new Map(prestasi.map((item, index) => [item.id, kejuaraanList[index] || item.kejuaraan]))
  const kategoriById = new Map(prestasi.map((item, index) => [item.id, kategoriList[index] || item.kategori]))

  const groups = tahunList.map(tahun => {
    const inYear = prestasi.filter(item => yearOf(item) === tahun)
    const eventMap = new Map<string, AchievementRow[]>()
    for (const item of inYear) {
      const list = eventMap.get(item.kejuaraan) ?? []
      list.push(item)
      eventMap.set(item.kejuaraan, list)
    }
    const events = Array.from(eventMap.values()).map(items => {
      const sortedItems = [...items].sort((a, b) => {
        const rankDiff = (rankOf(a.judul) || 9) - (rankOf(b.judul) || 9)
        return rankDiff !== 0 ? rankDiff : a.namaAtlet.localeCompare(b.namaAtlet, 'id')
      })
      const dated = sortedItems.filter(item => item.tanggal).map(item => item.tanggal as Date)
      return {
        key: sortedItems[0].kejuaraan,
        title: kejuaraanById.get(sortedItems[0].id) || sortedItems[0].kejuaraan,
        date: dated.length > 0 ? new Date(Math.max(...dated.map(date => date.getTime()))) : null,
        items: sortedItems,
      }
    })
    return { tahun, events }
  })

  return (
    <div>
      <PageHero
        label={en ? 'Achievements' : 'Prestasi'}
        title={en ? 'UKM Achievements' : 'Prestasi UKM'}
        description={
          en
            ? 'Celebrating the accomplishments of Taekwondo UBG athletes from various championships.'
            : 'Merayakan pencapaian para atlet Taekwondo UBG dari berbagai kejuaraan.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd max-w-6xl">
          {all.length > 0 && (
            <div className="mx-auto max-w-2xl">
              <MonthYearFilter years={years} active={{ tahun: tahunFilter || undefined, bulan: bulanFilter || undefined }} lang={lang} />
            </div>
          )}

          {prestasi.length === 0 ? (
            <div className="card-surface flex flex-col items-center gap-3 px-6 py-16 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-semibold text-[var(--tkd-ink)]">
                {all.length === 0
                  ? en
                    ? 'No achievements recorded yet.'
                    : 'Belum ada data prestasi.'
                  : en
                    ? 'No achievements match the selected month and year.'
                    : 'Belum ada prestasi pada bulan dan tahun yang dipilih.'}
              </p>
              {all.length > 0 && (
                <p className="max-w-md text-sm text-[var(--tkd-muted)]">
                  {en ? 'Try another month or year, or reset the filter.' : 'Coba pilih bulan atau tahun lain, atau reset filter.'}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-16">
              {groups.map(group => (
                <div key={group.tahun}>
                  <div className="mb-8 flex items-center gap-4">
                    <span className="inline-flex items-center gap-2 rounded-2xl bg-[var(--tkd-primary)] px-4 py-2 font-heading text-xl font-semibold text-white shadow-[0_14px_28px_-18px_rgba(8,19,64,0.8)]">
                      <CalendarDays className="h-4 w-4 text-[var(--tkd-gold-light)]" aria-hidden="true" />
                      {group.tahun}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-r from-[var(--tkd-line)] to-transparent" aria-hidden="true" />
                  </div>

                  <div className="space-y-10">
                    {group.events.map(event => (
                      <div key={event.key}>
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-gold)]/15 text-[var(--tkd-gold-ink)]">
                              <Trophy className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-base font-semibold leading-snug text-[var(--tkd-ink)] sm:text-lg">{event.title}</h3>
                              {event.date && (
                                <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">{formatTanggal(event.date, lang)}</p>
                              )}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-3 py-1 text-xs font-medium text-[var(--tkd-muted)]">
                            {event.items.length} {en ? 'athletes' : 'atlet'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {event.items.map((item, index) => {
                            const rank = rankOf(item.judul)
                            const medal = MEDAL_STYLES[rank]
                            const prodi = prodiLabel(item.jurusan)
                            return (
                              <Reveal key={item.id} delay={Math.min(index * 50, 250)} className="h-full">
                                <article className="card-surface card-hover group relative flex h-full flex-col overflow-hidden p-5">
                                  <span className={`absolute inset-x-0 top-0 h-1 ${medal ? medal.bar : 'bg-[var(--tkd-line)]'}`} aria-hidden="true" />
                                  <div className="flex items-start gap-3.5">
                                    {item.fotoUrl ? (
                                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--tkd-primary-tint)] shadow-[0_12px_22px_-16px_rgba(8,19,64,0.8)]">
                                        <Image
                                          src={item.fotoUrl}
                                          alt={item.namaAtlet}
                                          fill
                                          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                                          unoptimized
                                        />
                                      </div>
                                    ) : (
                                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                                        {rank ? (
                                          <Medal className="h-6 w-6 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" aria-hidden="true" />
                                        ) : (
                                          <Trophy className="h-6 w-6 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" aria-hidden="true" />
                                        )}
                                      </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wide ${medal ? medal.badge : 'border-[var(--tkd-line)] bg-[var(--tkd-surface)] text-[var(--tkd-gold-ink)]'}`}>
                                          {medal ? (en ? medal.en : medal.id) : kategoriById.get(item.id)}
                                        </span>
                                        {medal && (
                                          <span className="inline-block rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.65rem] font-medium text-[var(--tkd-muted)]">
                                            {kategoriById.get(item.id)}
                                          </span>
                                        )}
                                      </div>
                                      <h4 className="mt-2 text-base font-semibold leading-snug text-[var(--tkd-ink)] transition-colors duration-300 group-hover:text-[var(--tkd-primary)]">
                                        {item.namaAtlet}
                                      </h4>
                                      <p className="mt-1 text-sm font-medium leading-snug text-[var(--tkd-primary)]">
                                        {detailById.get(item.id)}
                                      </p>
                                      {(prodi || item.nim) && (
                                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
                                          {prodi}
                                          {prodi && item.nim && <span> · </span>}
                                          {item.nim && <span>NIM {item.nim}</span>}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {item.instagram && (
                                    <div className="mt-4 border-t border-[var(--tkd-line)] pt-3">
                                      <a
                                        href={`https://instagram.com/${item.instagram.replace(/^@/, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-full border border-[var(--tkd-line)] px-2.5 py-1 text-xs font-medium text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]"
                                      >
                                        <AtSign className="h-3 w-3" aria-hidden="true" /> @{item.instagram.replace(/^@/, '')}
                                      </a>
                                    </div>
                                  )}
                                </article>
                              </Reveal>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
