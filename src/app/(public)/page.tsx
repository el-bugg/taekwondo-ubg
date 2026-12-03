import { auth } from '@/lib/auth'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Wallet,
  CloudRain,
  Link2,
  Send,
} from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, whatsappUrl, defaultOfficialLinks } from '@/lib/site-setting-values'
import Reveal from '@/components/Reveal'

export default async function Home() {
  const session = await auth()
  const isLoggedIn = !!session?.user
  const isAdminOrPelatih = session?.user?.role === 'ADMIN' || session?.user?.role === 'PELATIH'

  const [berita, events, achievements, jadwal, stats, settings] = await Promise.all([
    prisma.news.findMany({ where: { status: 'PUBLISHED' }, orderBy: { tanggalTerbit: 'desc' }, take: 3 }),
    prisma.event.findMany({ where: { tanggal: { gte: new Date() } }, orderBy: { tanggal: 'asc' }, take: 3 }),
    prisma.achievement.findMany({ orderBy: { tahun: 'desc' }, take: 4 }),
    prisma.trainingSchedule.findMany({ orderBy: { hari: 'asc' } }),
    Promise.all([
      prisma.user.count({ where: { isActive: true, role: 'ANGGOTA' } }),
      prisma.achievement.count(),
      prisma.trainingSchedule.count(),
      prisma.event.count({ where: { tanggal: { gte: new Date() } } }),
    ]),
    getSiteSettings(),
  ])

  const [anggotaAktif, jumlahPrestasi, jumlahJadwal, agendaMendatang] = stats

  const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }
  const jadwalSorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))

  const siteName = siteSetting(settings, 'site_name', 'Taekwondo UBG')
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri')
  const logoUrl = siteSetting(settings, 'site_logo', '/logo.jpg')
  const carrdLink = siteSetting(settings, 'link_carrd', defaultOfficialLinks.carrd)
  const mapsLink = siteSetting(settings, 'link_maps', defaultOfficialLinks.maps)
  const channelLink = siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel)
  const waLink = whatsappUrl(siteSetting(settings, 'contact_wa'))

  const rainPlan = siteSetting(settings, 'rain_plan')
  const attendancePolicy = siteSetting(settings, 'attendance_policy')
  const cashPolicy = siteSetting(settings, 'cash_policy')

  const guideCards = [
    rainPlan && { icon: CloudRain, title: 'Saat hujan turun', text: rainPlan, href: '/jadwal', cta: 'Lihat jadwal & rencana' },
    attendancePolicy && { icon: ShieldCheck, title: 'Kehadiran & turnamen', text: attendancePolicy, href: '/jadwal', cta: 'Baca aturannya' },
    cashPolicy && { icon: Wallet, title: 'Kas & laporan', text: cashPolicy, href: '/kontak', cta: 'Tanya pengurus' },
  ].filter(Boolean) as { icon: typeof Wallet; title: string; text: string; href: string; cta: string }[]

  return (
    <div>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-[var(--tkd-bg)]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-[var(--tkd-primary)]/[0.08] blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[var(--tkd-gold)]/[0.08] blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--tkd-primary-soft)]/40 to-transparent" />
        </div>

        <div className="container-tkd relative grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:py-28">
          <div className="animate-fade-in-up max-w-2xl">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" />
              {siteName}
            </span>
            <h1 className="mt-6 text-[2.4rem] leading-[1.05] font-semibold text-[var(--tkd-ink)] sm:text-5xl lg:text-[3.8rem]">
              {siteSetting(settings, 'home_title', 'Latih Diri, Raih Prestasi')}
            </h1>
            <p className="mt-3 font-heading text-xl leading-snug font-medium italic text-[var(--tkd-gold-ink)] sm:text-2xl lg:text-3xl">
              {siteSetting(settings, 'home_accent', 'Jadilah Juara')}
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--tkd-muted)]">
              {siteSetting(settings, 'home_tagline', 'Bergabunglah dengan komunitas Taekwondo UBG dan kembangkan potensi diri Anda.')}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {!isLoggedIn ? (
                <Link href="/daftar" className="btn-primary group">
                  Daftar sekarang
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              ) : (
                <Link href={isAdminOrPelatih ? '/admin' : '/anggota'} className="btn-primary group">
                  Buka menu {isAdminOrPelatih ? 'admin' : 'anggota'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              )}
              <Link href={isLoggedIn ? '/jadwal' : '/tentang'} className="btn-outline group">
                {isLoggedIn ? 'Jadwal latihan' : 'Kenali UKM kami'}
                <ArrowUpRight className="h-4 w-4 text-[var(--tkd-gold-ink)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            {(carrdLink || mapsLink || channelLink || waLink) && (
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--tkd-muted)]">
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold-ink)]">Tautan resmi</span>
                {carrdLink && <a href={carrdLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tkd-primary)]"><Link2 className="h-3.5 w-3.5" /> Carrd</a>}
                {mapsLink && <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tkd-primary)]"><MapPin className="h-3.5 w-3.5" /> Lokasi</a>}
                {channelLink && <a href={channelLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tkd-primary)]"><Send className="h-3.5 w-3.5" /> Kanal WA</a>}
                {waLink && <a href={waLink} className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tkd-primary)]"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>}
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[25rem] lg:max-w-[27rem]">
            <div className="emblem float-soft aspect-square w-full">
              <div className="emblem-glow" />
              <div className="emblem-ring" />
              <div className="emblem-ring emblem-ring--inner" />
              <div className="emblem-core">
                <Image src={logoUrl} alt={`Logo ${siteName}`} width={420} height={420} className="h-auto w-[86%] object-contain" unoptimized priority />
              </div>
            </div>

            {tahunBerdiri && (
              <div className="absolute -left-2 top-8 hidden max-w-[9.5rem] rounded-2xl border border-[var(--tkd-line)] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-26px_rgba(8,19,64,0.45)] backdrop-blur sm:block">
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold-ink)]">Berdiri sejak</p>
                <p className="font-heading text-xl font-semibold text-[var(--tkd-primary)]">{tahunBerdiri}</p>
              </div>
            )}
            <div className="absolute -right-1 bottom-10 hidden items-center gap-3 rounded-2xl border border-[var(--tkd-line)] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-26px_rgba(8,19,64,0.45)] backdrop-blur sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><Users className="h-4 w-4" /></span>
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-muted)]">Anggota aktif</p>
                <p className="font-heading text-lg font-semibold text-[var(--tkd-ink)]">{anggotaAktif}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:hidden">
              {tahunBerdiri && (
                <span className="rounded-full border border-[var(--tkd-line)] bg-white/90 px-3 py-1.5 text-xs font-medium text-[var(--tkd-gold-ink)]">
                  Berdiri sejak <strong className="font-semibold">{tahunBerdiri}</strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tkd-line)] bg-white/90 px-3 py-1.5 text-xs font-medium text-[var(--tkd-muted)]">
                <Users className="h-3.5 w-3.5 text-[var(--tkd-primary)]" />
                <strong className="font-semibold text-[var(--tkd-ink)]">{anggotaAktif}</strong> anggota aktif
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="container-tkd pb-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[var(--tkd-primary)] text-white shadow-[0_30px_60px_-40px_rgba(8,19,64,0.75)]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(206,17,38,0.2),transparent_55%)]" />
            <div className="relative grid grid-cols-2 divide-x divide-white/10 md:grid-cols-4">
              {[
                { value: anggotaAktif, label: 'Anggota aktif' },
                { value: jumlahJadwal, label: 'Jadwal latihan' },
                { value: jumlahPrestasi, label: 'Prestasi diraih' },
                { value: agendaMendatang, label: 'Agenda mendatang' },
              ].map(item => (
                <div key={item.label} className="px-6 py-8 text-center sm:py-10">
                  <p className="font-heading text-3xl font-semibold text-[var(--tkd-gold-light)] sm:text-4xl">{item.value}</p>
                  <p className="mt-1.5 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-white/70">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= JADWAL + PANDUAN ================= */}
      <section className="section-shell">
        <div className="container-tkd">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <Reveal>
              <div>
                <span className="eyebrow">Rutinitas</span>
                <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Latihan yang teratur, tempat yang jelas.</h2>
                <p className="mt-4 max-w-md leading-relaxed text-[var(--tkd-muted)]">
                  Cek jadwal mingguan sebelum berangkat. Saat hujan, tempat latihan mengikuti rencana cadangan yang disepakati pengurus.
                </p>
                <Link href="/jadwal" className="btn-outline group mt-7">
                  Lihat jadwal lengkap
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>

            <div className="space-y-3">
              {jadwalSorted.length === 0 ? (
                <Reveal>
                  <div className="card-surface p-8 text-center text-[var(--tkd-muted)]">Jadwal latihan belum diatur. Silakan cek kembali nanti.</div>
                </Reveal>
              ) : (
                jadwalSorted.map((j, index) => (
                  <Reveal key={j.id} delay={index * 70}>
                    <div className="card-surface card-hover flex items-center gap-5 p-5 sm:p-6">
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[var(--tkd-primary-tint)] text-center">
                        <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--tkd-primary)]">{j.hari.substring(0, 3)}</span>
                        <span className="mt-0.5 flex items-center gap-1 text-[0.65rem] text-[var(--tkd-muted)]"><Clock className="h-3 w-3" />{j.jamMulai}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[var(--tkd-ink)]">{j.hari}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--tkd-muted)]"><Clock className="h-3.5 w-3.5 shrink-0" />{j.jamMulai} – {j.jamSelesai}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--tkd-muted)]"><MapPin className="h-3.5 w-3.5 shrink-0" />{j.lokasi}</p>
                      </div>
                    </div>
                  </Reveal>
                ))
              )}
            </div>
          </div>

          {guideCards.length > 0 && (
            <div className="mt-14 grid gap-4 md:grid-cols-3">
              {guideCards.map((card, index) => (
                <Reveal key={card.title} delay={index * 90}>
                  <div className="card-surface card-hover h-full p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><card.icon className="h-5 w-5" /></span>
                    <h3 className="mt-4 text-lg font-semibold text-[var(--tkd-ink)]">{card.title}</h3>
                    <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{card.text}</p>
                    <Link href={card.href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--tkd-primary)] transition-colors hover:text-[var(--tkd-gold-ink)]">
                      {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= BERITA + AGENDA ================= */}
      {(berita.length > 0 || events.length > 0) && (
        <section className="section-shell bg-white/60">
          <div className="container-tkd">
            <div className={`grid gap-12 ${berita.length > 0 && events.length > 0 ? 'lg:grid-cols-[1.35fr_1fr]' : ''}`}>
              {berita.length > 0 && (
                <div>
                  <Reveal>
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <span className="eyebrow">Kabar terbaru</span>
                        <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Dari dojang kami</h2>
                      </div>
                      <Link href="/berita" className="link-underline hidden shrink-0 text-sm font-semibold text-[var(--tkd-primary)] sm:inline">Semua berita</Link>
                    </div>
                  </Reveal>
                  <div className="mt-8 space-y-3">
                    {berita.map((item, index) => (
                      <Reveal key={item.id} delay={index * 80}>
                        <Link href={`/berita/${item.slug}`} className="card-surface card-hover group flex gap-4 overflow-hidden p-4 sm:p-5">
                          <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[var(--tkd-primary)] sm:h-28 sm:w-36">
                            {item.gambarUrl ? (
                              <Image src={item.gambarUrl} alt={item.judul} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                            ) : (
                              <span className="grid h-full w-full place-items-center text-[var(--tkd-gold-light)]"><Newspaper className="h-7 w-7" /></span>
                            )}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-gold-ink)]">{item.kategori}</span>
                            <h3 className="mt-1 line-clamp-2 font-semibold leading-snug text-[var(--tkd-ink)] transition-colors group-hover:text-[var(--tkd-primary)]">{item.judul}</h3>
                            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--tkd-muted)]">{item.isi}</p>
                            <span className="mt-auto pt-2 text-xs text-[var(--tkd-muted)]/80">
                              {item.tanggalTerbit?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                        </Link>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}

              {events.length > 0 && (
                <div>
                  <Reveal>
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <span className="eyebrow">Agenda</span>
                        <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Yang akan datang</h2>
                      </div>
                      <Link href="/agenda" className="link-underline hidden shrink-0 text-sm font-semibold text-[var(--tkd-primary)] sm:inline">Semua agenda</Link>
                    </div>
                  </Reveal>
                  <div className="mt-8 space-y-3">
                    {events.map((e, index) => (
                      <Reveal key={e.id} delay={index * 80}>
                        <div className="card-surface card-hover flex gap-4 p-5">
                          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary)] text-white">
                            <span className="font-heading text-xl font-semibold leading-none">{new Date(e.tanggal).getDate()}</span>
                            <span className="mt-0.5 text-[0.6rem] uppercase tracking-wide text-white/80">{new Date(e.tanggal).toLocaleString('id-ID', { month: 'short' })}</span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-gold-ink)]">{e.kategori}</span>
                            <h3 className="mt-1 font-semibold leading-snug text-[var(--tkd-ink)]">{e.judul}</h3>
                            <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--tkd-muted)]"><MapPin className="h-3.5 w-3.5" />{e.lokasi}</p>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ================= PRESTASI ================= */}
      {achievements.length > 0 && (
        <section className="section-shell">
          <div className="container-tkd">
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="eyebrow">Prestasi</span>
                  <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Kerja keras yang berbuah</h2>
                  <p className="mt-3 max-w-xl text-[var(--tkd-muted)]">Catatan pencapaian atlet Taekwondo UBG di berbagai kejuaraan.</p>
                </div>
                <Link href="/prestasi" className="link-underline text-sm font-semibold text-[var(--tkd-primary)]">Semua prestasi</Link>
              </div>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {achievements.map((a, index) => (
                <Reveal key={a.id} delay={index * 80}>
                  <div className="card-surface card-hover group h-full p-6 text-center">
                    <div className="mx-auto grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-[var(--tkd-primary-tint)]">
                      {a.fotoUrl ? (
                        <Image src={a.fotoUrl} alt={a.namaAtlet} width={64} height={64} className="h-full w-full object-cover" unoptimized />
                      ) : (
                        <Trophy className="h-6 w-6 text-[var(--tkd-primary)]" />
                      )}
                    </div>
                    <span className="mt-4 inline-block rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wide text-[var(--tkd-gold-ink)]">{a.tahun}</span>
                    <h3 className="mt-2 text-[0.98rem] font-semibold leading-snug text-[var(--tkd-ink)]">{a.judul}</h3>
                    <p className="mt-1 text-sm text-[var(--tkd-muted)]">{a.namaAtlet}</p>
                    <p className="mt-0.5 text-xs text-[var(--tkd-primary)]">{a.kejuaraan}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="container-tkd pb-16 pt-4">
        <Reveal>
          <div className="hero-gradient hero-texture relative overflow-hidden rounded-[1.75rem] px-6 py-14 text-center text-white sm:px-12 sm:py-16">
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[var(--tkd-gold-light)]">
                <CalendarDays className="h-3.5 w-3.5" /> Pendaftaran anggota
              </span>
              <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
                {!isLoggedIn ? 'Siap melangkah ke matras?' : 'Sampai jumpa di latihan berikutnya.'}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                {!isLoggedIn
                  ? 'Daftarkan diri Anda, lengkapi data, dan mulai perjalanan sebagai atlet Taekwondo UBG.'
                  : 'Kelola kehadiran, iuran, dan materi latihan dari menu anggota Anda.'}
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                {!isLoggedIn ? (
                  <>
                    <Link href="/daftar" className="btn-gold group">
                      Daftar sekarang
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    <Link href="/kontak" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                      Tanya pengurus
                    </Link>
                  </>
                ) : (
                  <Link href={isAdminOrPelatih ? '/admin' : '/anggota'} className="btn-gold group">
                    Buka menu {isAdminOrPelatih ? 'admin' : 'anggota'}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
