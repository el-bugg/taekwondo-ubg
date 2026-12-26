import type { Metadata } from 'next'
import { Clock, MapPin, ArrowUpRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import { hariLabel } from '@/lib/i18n'
import { getLang } from '@/lib/lang-server'
import { translateMany } from '@/lib/translate'

const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'Schedule',
        description: 'Weekly training schedule of UKM Taekwondo Universitas Bumigora, including time and location.',
      }
    : {
        title: 'Jadwal',
        description: 'Jadwal latihan rutin mingguan UKM Taekwondo Universitas Bumigora beserta waktu dan lokasinya.',
      }
}

export default async function Jadwal() {
  const [jadwal, settings, lang] = await Promise.all([
    prisma.trainingSchedule.findMany(),
    getSiteSettings(),
    getLang(),
  ])
  const en = lang === 'en'
  const sorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))
  const mapsLink = siteSetting(settings, 'maps_url', siteSetting(settings, 'link_maps', defaultOfficialLinks.maps))
  const [lokasiList, keteranganList] = await Promise.all([
    translateMany(sorted.map(item => item.lokasi), lang),
    translateMany(sorted.map(item => item.keterangan ?? ''), lang),
  ])

  return (
    <div>
      <PageHero
        label={en ? 'Schedule' : 'Jadwal'}
        title={en ? 'Training Schedule' : 'Jadwal Latihan'}
        description={
          en
            ? 'Regular weekly training. Check again before coming.'
            : 'Latihan rutin setiap minggu. Cek kembali sebelum berangkat.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd max-w-4xl">
          {sorted.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">
              <p>{en ? 'No training schedule yet.' : 'Belum ada jadwal latihan.'}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {sorted.map((item, index) => (
                <Reveal key={item.id} delay={index * 80} className="h-full">
                  <article className="card-surface flex h-full flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-heading text-[1.75rem] font-bold leading-none text-[var(--tkd-primary)]">
                        {hariLabel(item.hari, lang)}
                      </h3>
                      {item.keterangan && (
                        <span className="mt-1 text-xs font-semibold text-[var(--tkd-gold-ink)]">
                          {keteranganList[index]}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 space-y-2 border-t border-[var(--tkd-line)] pt-4">
                      <p className="flex items-center gap-2 text-sm font-medium text-[var(--tkd-ink)]">
                        <Clock className="h-4 w-4 shrink-0 text-[var(--tkd-primary)]" aria-hidden="true" />
                        {item.jamMulai} – {item.jamSelesai}{en ? ' WITA' : ''}
                      </p>
                      <p className="flex items-start gap-2 text-sm leading-relaxed text-[var(--tkd-muted)]">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" aria-hidden="true" />
                        <span>{lokasiList[index]}</span>
                      </p>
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
                  className="btn-outline group"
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
    </div>
  )
}
