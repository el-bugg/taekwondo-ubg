import { Clock, MapPin, CloudRain, ArrowUpRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import { hariLabel } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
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
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">
              {en ? 'No training schedule yet.' : 'Belum ada jadwal latihan.'}
            </div>
          ) : (
            <div className="space-y-3">
              {sorted.map((item, index) => (
                <Reveal key={item.id} delay={index * 70}>
                  <div className="card-surface card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[var(--tkd-primary)] text-center text-white">
                      <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em]">{hariLabel(item.hari, lang).substring(0, 3)}</span>
                      <span className="mt-0.5 text-[0.62rem] text-white/75">{hariLabel(item.hari, lang)}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold text-[var(--tkd-ink)]">{hariLabel(item.hari, lang)}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[var(--tkd-muted)]">
                        <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-[var(--tkd-gold-ink)]" />{item.jamMulai} – {item.jamSelesai}{en ? ' WITA' : ''}</span>
                        <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[var(--tkd-gold-ink)]" />{lokasiList[index]}</span>
                      </div>
                    </div>
                    {item.keterangan && (
                      <span className="w-fit shrink-0 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)] px-3 py-1 text-xs font-medium text-[var(--tkd-primary)]">
                        {keteranganList[index]}
                      </span>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {mapsLink && (
            <Reveal>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--tkd-primary)] transition-colors hover:text-[var(--tkd-gold-ink)]"
              >
                <MapPin className="h-4 w-4" /> {en ? 'Open training location in Google Maps' : 'Buka lokasi latihan di Google Maps'}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Reveal>
          )}
        </div>
      </section>

      {rainPlan && (
        <section className="pb-20">
          <div className="container-tkd max-w-4xl">
            <Reveal>
              <div className="card-surface h-full p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><CloudRain className="h-5 w-5" /></span>
                <h2 className="mt-4 text-lg font-semibold text-[var(--tkd-ink)]">{en ? 'Rain plan' : 'Rencana saat hujan'}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{rainPlan}</p>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  )
}
