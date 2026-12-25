import { Trophy, AtSign } from 'lucide-react'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import MonthYearFilter from '@/components/MonthYearFilter'
import { formatTanggal } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { translateMany } from '@/lib/translate'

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

  const yearOf = (item: (typeof all)[number]) => item.tanggal ? item.tanggal.getUTCFullYear() : item.tahun
  const monthOf = (item: (typeof all)[number]) => (item.tanggal ? item.tanggal.getUTCMonth() + 1 : null)
  const years = Array.from(new Set(all.map(yearOf))).sort((a, b) => b - a)

  const prestasi = all.filter(item => {
    if (tahunFilter && String(yearOf(item)) !== tahunFilter) return false
    if (tahunFilter && bulanFilter && String(monthOf(item) ?? '') !== bulanFilter) return false
    return true
  })
  const tahunList = Array.from(new Set(prestasi.map(yearOf))).sort((a, b) => b - a)

  const [judulList] = await Promise.all([translateMany(prestasi.map(item => item.judul), lang)])
  const judulById = new Map(prestasi.map((item, index) => [item.id, judulList[index]]))
  const [kejuaraanList, kategoriList] = await Promise.all([
    translateMany(prestasi.map(item => item.kejuaraan), lang),
    translateMany(prestasi.map(item => item.kategori), lang),
  ])
  const kejuaraanById = new Map(prestasi.map((item, index) => [item.id, kejuaraanList[index]]))
  const kategoriById = new Map(prestasi.map((item, index) => [item.id, kategoriList[index]]))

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
        <div className="container-tkd">
          {all.length > 0 && (
            <div className="mx-auto max-w-2xl">
              <MonthYearFilter years={years} active={{ tahun: tahunFilter || undefined, bulan: bulanFilter || undefined }} lang={lang} />
            </div>
          )}

          {prestasi.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">
              {all.length === 0
                ? en
                  ? 'No achievements recorded yet.'
                  : 'Belum ada data prestasi.'
                : en
                  ? 'No achievements match the selected month and year.'
                  : 'Belum ada prestasi pada bulan dan tahun yang dipilih.'}
            </div>
          ) : (
            <>
              {tahunList.map(tahun => (
                <div key={tahun} className="mb-14 last:mb-0">
                  <h2 className="mb-6 flex items-center gap-3">
                    <span className="rounded-full bg-[var(--tkd-primary)] px-4 py-1.5 text-sm font-semibold text-white">{tahun}</span>
                    <span className="h-px flex-1 bg-[var(--tkd-line)]" />
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {prestasi.filter(item => yearOf(item) === tahun).map((item, index) => (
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
                              <h3 className="font-semibold leading-snug text-[var(--tkd-ink)] transition-colors duration-300 group-hover:text-[var(--tkd-primary)]">{judulById.get(item.id)}</h3>
                              <p className="mt-1 text-sm text-[var(--tkd-muted)]">{kejuaraanById.get(item.id)}</p>
                              <p className="mt-1 text-sm font-medium text-[var(--tkd-primary)]">{item.namaAtlet}</p>
                              {(item.nim || item.jurusan) && (
                                <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">
                                  {item.nim && <span>NIM {item.nim}</span>}
                                  {item.nim && item.jurusan && <span> · </span>}
                                  {item.jurusan && <span>{item.jurusan}</span>}
                                </p>
                              )}
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className="inline-block rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.65rem] font-medium text-[var(--tkd-gold-ink)]">{kategoriById.get(item.id)}</span>
                                {item.instagram && (
                                  <a
                                    href={`https://instagram.com/${item.instagram.replace(/^@/, '')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.65rem] font-medium text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]"
                                  >
                                    <AtSign className="h-3 w-3" /> @{item.instagram.replace(/^@/, '')}
                                  </a>
                                )}
                              </div>
                              {item.tanggal && (
                                <p className="mt-2 text-xs text-[var(--tkd-muted)]">{formatTanggal(item.tanggal, lang)}</p>
                              )}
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
