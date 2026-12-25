import { CalendarDays, Clock, MapPin, Moon, CloudRain, ArrowUpRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import { hariLabel } from '@/lib/i18n'
import { getLang } from '@/lib/lang-server'
import { translateText, translateMany } from '@/lib/translate'

const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }

export default async function Jadwal() {
  const [jadwal, settings, lang] = await Promise.all([
    prisma.trainingSchedule.findMany(),
    getSiteSettings(),
    getLang(),
  ])
  const en = lang === 'en'
  const sorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))
  const rainPlanRaw = siteSetting(settings, 'rain_plan')
  const mapsLink = siteSetting(settings, 'maps_url', siteSetting(settings, 'link_maps', defaultOfficialLinks.maps))
  const [lokasiList, keteranganList, rainPlan] = await Promise.all([
    translateMany(sorted.map(item => item.lokasi), lang),
    translateMany(sorted.map(item => item.keterangan ?? ''), lang),
    translateText(rainPlanRaw, lang),
  ])

  return (
    <div>
      <PageHero
        label={en ? 'Schedule' : 'Jadwal'}
        title={en ? 'Training Schedule' : 'Jadwal Latihan'}
        description={
          en
            ? 'Regular weekly training. Please check again before coming — times and places may adjust to campus conditions.'
            : 'Latihan rutin setiap minggu. Periksa kembali sebelum berangkat — waktu dan tempat dapat menyesuaikan kondisi kampus.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd max-w-4xl">
          {sorted.length === 0 ? (
            <div className="card-surface flex flex-col items-center gap-3 py-16 text-center text-[var(--tkd-muted)]">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                <CalendarDays className="h-5 w-5" />
              </span>
              <p>{en ? 'No training schedule yet.' : 'Belum ada jadwal latihan.'}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {sorted.map((item, index) => (
                <Reveal key={item.id} delay={index * 80} className="h-full">
                  <article className="card-surface card-hover group relative flex h-full flex-col overflow-hidden p-5 sm:p-6">
                    <span className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[var(--tkd-primary-tint)]/70 transition-transform duration-500 group-hover:scale-110" aria-hidden="true" />
                    <div className="relative flex items-start justify-between gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[var(--tkd-primary)] to-[var(--tkd-primary-dark)] text-[var(--tkd-gold-light)] shadow-[0_14px_26px_-16px_rgba(8,19,64,0.9)]">
                        <CalendarDays className="h-5 w-5" aria-hidden="true" />
                      </span>
                      {item.keterangan && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tkd-gold)]/30 bg-[var(--tkd-gold)]/12 px-3 py-1 text-xs font-semibold text-[var(--tkd-gold-ink)]">
                          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                          {keteranganList[index]}
                        </span>
                      )}
                    </div>

                    <div className="relative mt-4">
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[var(--tkd-muted)]">{en ? 'Day' : 'Hari'}</p>
                      <h3 className="mt-0.5 font-heading text-2xl font-semibold leading-tight text-[var(--tkd-ink)] sm:text-[1.7rem]">
                        {hariLabel(item.hari, lang)}
                      </h3>
                    </div>

                    <div className="relative mt-5 space-y-3 border-t border-[var(--tkd-line)] pt-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-muted)]">{en ? 'Time' : 'Waktu'}</p>
                          <p className="text-sm font-semibold text-[var(--tkd-ink)]">{item.jamMulai} – {item.jamSelesai}{en ? ' WITA' : ''}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-muted)]">{en ? 'Location' : 'Lokasi'}</p>
                          <p className="text-sm leading-relaxed text-[var(--tkd-ink)]/80">{lokasiList[index]}</p>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {mapsLink && (
            <Reveal>
              <div className="mt-7 text-center">
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--tkd-primary)] transition hover:border-[var(--tkd-primary)] hover:shadow-[0_14px_30px_-18px_rgba(8,19,64,0.55)]"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {en ? 'Open training location in Google Maps' : 'Buka lokasi latihan di Google Maps'}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {rainPlan && (
        <section className="pb-20">
          <div className="container-tkd max-w-4xl">
            <Reveal>
              <div className="card-surface relative overflow-hidden p-6 sm:p-7">
                <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[var(--tkd-primary-tint)]/70" aria-hidden="true" />
                <div className="relative flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                    <CloudRain className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--tkd-ink)]">{en ? 'Rain plan' : 'Rencana saat hujan'}</h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{rainPlan}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  )
}
