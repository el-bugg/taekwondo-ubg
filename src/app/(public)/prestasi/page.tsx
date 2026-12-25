import { Trophy, AtSign, CalendarDays, Medal } from 'lucide-react'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import PageHero from '@/components/PageHero'
import ParallaxScene from '@/components/ParallaxScene'
import ParallaxMedia from '@/components/ParallaxMedia'
import MonthYearFilter from '@/components/MonthYearFilter'
import { formatTanggal } from '@/lib/i18n'
import { getLang } from '@/lib/lang-server'
import { translateMany } from '@/lib/translate'
import { prodiLabel } from '@/lib/taekwondo'
import { normalizeTingkat, rankTingkat, TINGKAT_LABELS, type TingkatKejuaraan } from '@/lib/prestasi'


type AchievementRow = {
  id: string
  judul: string
  kejuaraan: string
  tingkat: string | null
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

function initialsOf(nama: string) {
  const parts = nama.trim().split(/\s+/).slice(0, 2)
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || '?'
}

const MEDAL_STYLES: Record<number, { id: string; en: string; badge: string; media: string }> = {
  1: {
    id: 'Juara 1',
    en: '1st Place',
    badge: 'border-[#E6C675] bg-[#FBF4DF] text-[#7A5A12]',
    media: 'from-[#1B2C86] via-[#101F63] to-[#A9771B]',
  },
  2: {
    id: 'Juara 2',
    en: '2nd Place',
    badge: 'border-[#C9D2E0] bg-[#F1F4F9] text-[#475569]',
    media: 'from-[#1B2C86] via-[#101F63] to-[#7F8FA6]',
  },
  3: {
    id: 'Juara 3',
    en: '3rd Place',
    badge: 'border-[#E0B79A] bg-[#F9EEE5] text-[#7A4727]',
    media: 'from-[#1B2C86] via-[#101F63] to-[#9A6339]',
  },
}

const DEFAULT_MEDIA = 'from-[#1B2C86] via-[#101F63] to-[#8A1538]'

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

  const levelMap = new Map<TingkatKejuaraan, AchievementRow[]>()
  for (const item of prestasi) {
    const level = normalizeTingkat(item.tingkat, item.kejuaraan)
    const list = levelMap.get(level) ?? []
    list.push(item)
    levelMap.set(level, list)
  }

  const groups = Array.from(levelMap.entries())
    .map(([tingkat, items]) => {
      const eventMap = new Map<string, AchievementRow[]>()
      for (const item of items) {
        const list = eventMap.get(item.kejuaraan) ?? []
        list.push(item)
        eventMap.set(item.kejuaraan, list)
      }
      const events = Array.from(eventMap.values())
        .map(eventItems => {
          const sortedItems = [...eventItems].sort((a, b) => {
            const rankDiff = (rankOf(a.judul) || 9) - (rankOf(b.judul) || 9)
            return rankDiff !== 0 ? rankDiff : a.namaAtlet.localeCompare(b.namaAtlet, 'id')
          })
          const dated = sortedItems.filter(item => item.tanggal).map(item => item.tanggal as Date)
          const year = Math.max(...sortedItems.map(yearOf))
          return {
            key: sortedItems[0].kejuaraan,
            title: kejuaraanById.get(sortedItems[0].id) || sortedItems[0].kejuaraan,
            date: dated.length > 0 ? new Date(Math.max(...dated.map(date => date.getTime()))) : null,
            year,
            items: sortedItems,
          }
        })
        .sort((a, b) => {
          const timeA = a.date?.getTime() ?? Date.UTC(a.year, 0, 1)
          const timeB = b.date?.getTime() ?? Date.UTC(b.year, 0, 1)
          return timeB - timeA || a.title.localeCompare(b.title, 'id')
        })
      return { tingkat, events }
    })
    .sort((a, b) => rankTingkat(a.tingkat) - rankTingkat(b.tingkat))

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

      <ParallaxScene className="section-shell relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="parallax-grid parallax-layer parallax-layer--slow absolute inset-0 opacity-70" />
          <div className="parallax-layer parallax-layer--mid absolute -left-24 top-10 h-72 w-72 rounded-full bg-[var(--tkd-primary)]/[0.05] blur-3xl" />
          <div className="parallax-layer parallax-layer--fast absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-[var(--tkd-gold)]/[0.06] blur-3xl" />
          <div className="parallax-layer parallax-layer--drift absolute inset-y-0 right-[-3rem] hidden items-center xl:flex">
            <span className="parallax-ghost-word whitespace-nowrap text-[8rem] leading-none">{en ? 'Medals' : 'Medali'}</span>
          </div>
        </div>
        <div className="container-tkd relative max-w-6xl">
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
              {groups.map(group => {
                const levelLabel = TINGKAT_LABELS[group.tingkat]
                return (
                  <div key={group.tingkat}>
                    <div className="mb-8 flex flex-wrap items-center gap-3 sm:gap-4">
                      <span className="inline-flex items-center gap-2 rounded-2xl bg-[var(--tkd-primary)] px-4 py-2 font-heading text-lg font-semibold text-white shadow-[0_14px_28px_-18px_rgba(8,19,64,0.8)]">
                        <Trophy className="h-4 w-4 text-[var(--tkd-gold-light)]" aria-hidden="true" />
                        {en ? `${levelLabel.en} Level` : `Tingkat ${levelLabel.id}`}
                      </span>
                      <span className="rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-3 py-1 text-xs font-medium text-[var(--tkd-muted)]">
                        {group.events.length} {en ? 'championships' : 'kejuaraan'}
                      </span>
                      <span className="hidden h-px flex-1 bg-gradient-to-r from-[var(--tkd-line)] to-transparent sm:block" aria-hidden="true" />
                    </div>

                    <div className="space-y-12">
                      {group.events.map(event => (
                        <div key={event.key}>
                          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-3">
                              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-gold)]/15 text-[var(--tkd-gold-ink)]">
                                <Trophy className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <h3 className="text-base font-semibold leading-snug text-[var(--tkd-ink)] sm:text-lg">{event.title}</h3>
                                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--tkd-muted)]">
                                  <span className="inline-flex items-center gap-1">
                                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                                    {event.date ? formatTanggal(event.date, lang) : event.year}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{event.items.length} {en ? 'athletes' : 'atlet'}</span>
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {event.items.map(item => {
                              const rank = rankOf(item.judul)
                              const medal = MEDAL_STYLES[rank]
                              const prodi = prodiLabel(item.jurusan)
                              return (
                                <article key={item.id} className="card-surface card-hover group flex h-full flex-col overflow-hidden">
                                    <div className={`relative w-full overflow-hidden bg-[var(--tkd-primary-tint)] ${item.fotoUrl ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}>
                                      {item.fotoUrl ? (
                                        <ParallaxMedia className="absolute inset-0">
                                          <Image
                                            src={item.fotoUrl}
                                            alt={`Foto ${item.namaAtlet}`}
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            className="object-cover object-[center_18%] transition-transform duration-700 group-hover:scale-[1.04]"
                                            unoptimized
                                          />
                                        </ParallaxMedia>
                                      ) : (
                                        <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${medal ? medal.media : DEFAULT_MEDIA}`}>
                                          <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_55%)]" aria-hidden="true" />
                                          <Medal className="absolute -bottom-4 -right-3 h-24 w-24 text-white/10" aria-hidden="true" />
                                          <span className="relative grid h-20 w-20 place-items-center rounded-full border-4 border-white/25 bg-white/10 font-heading text-2xl font-bold text-white backdrop-blur-sm">
                                            {initialsOf(item.namaAtlet)}
                                          </span>
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-1 flex-col p-5">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {medal && (
                                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide ${medal.badge}`}>
                                            <Medal className="h-3 w-3" aria-hidden="true" />
                                            {en ? medal.en : medal.id}
                                          </span>
                                        )}
                                        <span className="inline-flex items-center rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-2.5 py-1 text-[0.66rem] font-medium text-[var(--tkd-muted)]">
                                          {kategoriById.get(item.id)}
                                        </span>
                                      </div>
                                      <h4 className="mt-3 text-lg font-semibold leading-snug text-[var(--tkd-ink)] transition-colors duration-300 group-hover:text-[var(--tkd-primary)]">
                                        {item.namaAtlet}
                                      </h4>
                                      <p className="mt-1.5 text-sm font-medium leading-snug text-[var(--tkd-primary)]">
                                        {detailById.get(item.id)}
                                      </p>
                                      {(prodi || item.nim) && (
                                        <p className="mt-2.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
                                          {prodi}
                                          {prodi && item.nim && <span> · </span>}
                                          {item.nim && <span>NIM {item.nim}</span>}
                                        </p>
                                      )}
                                      {item.instagram && (
                                        <div className="mt-auto pt-4">
                                          <div className="border-t border-[var(--tkd-line)] pt-3">
                                            <a
                                              href={`https://instagram.com/${item.instagram.replace(/^@/, '')}`}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 rounded-full border border-[var(--tkd-line)] px-2.5 py-1 text-xs font-medium text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]"
                                            >
                                              <AtSign className="h-3 w-3" aria-hidden="true" /> @{item.instagram.replace(/^@/, '')}
                                            </a>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </article>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </ParallaxScene>
    </div>
  )
}
