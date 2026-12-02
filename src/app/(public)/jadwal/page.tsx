import { Clock, MapPin, CloudRain, ShieldCheck, ArrowUpRight, CalendarDays } from 'lucide-react'
import prisma from '@/lib/prisma'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }

export default async function Jadwal() {
  const [jadwal, settings] = await Promise.all([
    prisma.trainingSchedule.findMany(),
    getSiteSettings(),
  ])
  const sorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))
  const rainPlan = siteSetting(settings, 'rain_plan')
  const attendancePolicy = siteSetting(settings, 'attendance_policy')
  const mapsLink = siteSetting(settings, 'link_maps', defaultOfficialLinks.maps)

  return (
    <div>
      <PageHero
        label="Jadwal"
        title="Jadwal Latihan"
        description="Latihan rutin setiap minggu. Periksa kembali sebelum berangkat — waktu dan tempat dapat menyesuaikan kondisi kampus."
      />

      <section className="section-shell">
        <div className="container-tkd max-w-4xl">
          {sorted.length === 0 ? (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">Belum ada jadwal latihan.</div>
          ) : (
            <div className="space-y-3">
              {sorted.map((item, index) => (
                <Reveal key={item.id} delay={index * 70}>
                  <div className="card-surface card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[var(--tkd-primary)] text-center text-white">
                      <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em]">{item.hari.substring(0, 3)}</span>
                      <span className="mt-0.5 text-[0.62rem] text-white/75">{item.hari}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold text-[var(--tkd-ink)]">{item.hari}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[var(--tkd-muted)]">
                        <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-[var(--tkd-gold-ink)]" />{item.jamMulai} – {item.jamSelesai}</span>
                        <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[var(--tkd-gold-ink)]" />{item.lokasi}</span>
                      </div>
                    </div>
                    {item.keterangan && (
                      <span className="w-fit shrink-0 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)] px-3 py-1 text-xs font-medium text-[var(--tkd-primary)]">
                        {item.keterangan}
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
                <MapPin className="h-4 w-4" /> Buka lokasi latihan di Google Maps
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Reveal>
          )}
        </div>
      </section>

      {(rainPlan || attendancePolicy) && (
        <section className="pb-20">
          <div className="container-tkd max-w-4xl">
            <div className="grid gap-4 md:grid-cols-2">
              {rainPlan && (
                <Reveal>
                  <div className="card-surface h-full p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><CloudRain className="h-5 w-5" /></span>
                    <h2 className="mt-4 text-lg font-semibold text-[var(--tkd-ink)]">Rencana saat hujan</h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{rainPlan}</p>
                  </div>
                </Reveal>
              )}
              {attendancePolicy && (
                <Reveal delay={90}>
                  <div className="card-surface h-full p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><ShieldCheck className="h-5 w-5" /></span>
                    <h2 className="mt-4 text-lg font-semibold text-[var(--tkd-ink)]">Kehadiran &amp; seleksi turnamen</h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{attendancePolicy}</p>
                  </div>
                </Reveal>
              )}
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-[var(--tkd-muted)]">
              <CalendarDays className="h-3.5 w-3.5" /> Aturan ini dapat diperbarui pengurus melalui halaman admin.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
