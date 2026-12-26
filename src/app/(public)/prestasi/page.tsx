import type { Metadata } from 'next'
import { Trophy, CalendarDays } from 'lucide-react'
import prisma from '@/lib/prisma'
import PageHero from '@/components/PageHero'
import AchievementCard from '@/components/AchievementCard'
import MonthYearFilter from '@/components/MonthYearFilter'
import { formatTanggal } from '@/lib/i18n'
import { getLang } from '@/lib/lang-server'
import { translateMany } from '@/lib/translate'
import { normalizeTingkat, rankTingkat, rankOfJudul, detailJudul, TINGKAT_LABELS, type TingkatKejuaraan } from '@/lib/prestasi'
import { maskNim } from '@/lib/privacy'

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'Achievements',
        description: 'Achievements of UKM Taekwondo Universitas Bumigora athletes from international, national, and provincial championships.',
      }
    : {
        title: 'Prestasi',
        description: 'Prestasi atlet UKM Taekwondo Universitas Bumigora dari kejuaraan internasional, nasional, dan provinsi.',
      }
}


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
  deskripsi: string | null
  beritaUrl: string | null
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

  const rawDetail = (item: AchievementRow) => detailJudul(item.judul)

  const [detailList, kejuaraanList, kategoriList, deskripsiList] = await Promise.all([
    translateMany(prestasi.map(rawDetail), lang),
    translateMany(prestasi.map(item => item.kejuaraan), lang),
    translateMany(prestasi.map(item => item.kategori), lang),
    translateMany(prestasi.map(item => item.deskripsi ?? ''), lang),
  ])
  const detailById = new Map(prestasi.map((item, index) => [item.id, detailList[index] || rawDetail(item)]))
  const kejuaraanById = new Map(prestasi.map((item, index) => [item.id, kejuaraanList[index] || item.kejuaraan]))
  const kategoriById = new Map(prestasi.map((item, index) => [item.id, kategoriList[index] || item.kategori]))
  const deskripsiById = new Map(prestasi.map((item, index) => [item.id, deskripsiList[index] || item.deskripsi || null]))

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
            const rankDiff = (rankOfJudul(a.judul) || 9) - (rankOfJudul(b.judul) || 9)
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
              {groups.map(group => {
                const levelLabel = TINGKAT_LABELS[group.tingkat]
                return (
                  <div key={group.tingkat}>
                    <div className="mb-8 flex flex-wrap items-center gap-3 sm:gap-4">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-[var(--tkd-primary)] px-4 py-2 font-heading text-lg font-semibold text-white">
                        <Trophy className="h-4 w-4 text-[var(--tkd-gold-light)]" aria-hidden="true" />
                        {en ? `${levelLabel.en} Level` : `Tingkat ${levelLabel.id}`}
                      </span>
                      <span className="text-xs font-medium text-[var(--tkd-muted)]">
                        {group.events.length} {en ? (group.events.length === 1 ? 'championship' : 'championships') : 'kejuaraan'}
                      </span>
                      <span className="hidden h-px flex-1 bg-[var(--tkd-line)] sm:block" aria-hidden="true" />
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
                                  <span>{event.items.length} {en ? (event.items.length === 1 ? 'athlete' : 'athletes') : 'atlet'}</span>
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {event.items.map(item => (
                              <AchievementCard
                                key={item.id}
                                item={{
                                  id: item.id,
                                  judul: item.judul,
                                  kejuaraan: kejuaraanById.get(item.id) || item.kejuaraan,
                                  kategori: kategoriById.get(item.id) || item.kategori,
                                  namaAtlet: item.namaAtlet,
                                  nim: maskNim(item.nim) || null,
                                  jurusan: item.jurusan,
                                  instagram: item.instagram,
                                  fotoUrl: item.fotoUrl,
                                  deskripsi: deskripsiById.get(item.id) || null,
                                  beritaUrl: item.beritaUrl,
                                }}
                                detail={detailById.get(item.id) || detailJudul(item.judul)}
                                kejuaraan={kejuaraanById.get(item.id) || item.kejuaraan}
                                kategori={kategoriById.get(item.id) || item.kategori}
                                lang={lang}
                              />
                            ))}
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
      </section>
    </div>
  )
}
