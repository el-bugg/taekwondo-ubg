import type { CSSProperties } from 'react'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  Newspaper,
  Sparkles,
  Trophy,
  CloudRain,
  Link2,
  Send,
  ExternalLink,
} from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import Reveal from '@/components/Reveal'
import MapEmbed from '@/components/MapEmbed'
import ParallaxScene from '@/components/ParallaxScene'
import CountUp from '@/components/CountUp'
import { hariLabel, formatTanggal, t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { translateText, translateMany } from '@/lib/translate'

const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }

function excerpt(value: string, max = 150) {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text
}

export default async function Home() {
  const [berita, achievements, jadwal, counts, settings, lang] = await Promise.all([
    prisma.news.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ tanggalTerbit: 'desc' }, { createdAt: 'desc' }],
      take: 3,
    }),
    prisma.achievement.findMany({ orderBy: [{ tanggal: 'desc' }, { tahun: 'desc' }, { judul: 'asc' }], take: 4 }),
    prisma.trainingSchedule.findMany(),
    Promise.all([
      prisma.achievement.count(),
      prisma.trainingSchedule.count(),
    ]),
    getSiteSettings(),
    getLang(),
  ])

  const en = lang === 'en'
  const [jumlahPrestasi, jumlahJadwal] = counts
  const jadwalSorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))

  const siteName = siteSetting(settings, 'site_name', 'Taekwondo UBG')
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri', '2012')
  const logoUrl = siteSetting(settings, 'site_logo', '/logo.jpg')
  const carrdLink = siteSetting(settings, 'carrd_url', siteSetting(settings, 'link_carrd', defaultOfficialLinks.carrd))
  const channelLink = siteSetting(settings, 'wa_channel', siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel))
  const rainPlanRaw = siteSetting(settings, 'rain_plan')
  const taglineRaw = siteSetting(settings, 'home_tagline', 'Pusat informasi resmi UKM Taekwondo Universitas Bumigora: jadwal latihan, prestasi, berita, dan pendaftaran anggota baru.')

  const [tagline, rainPlan, lokasiList, beritaJudul, beritaKategori, beritaExcerpt, prestasiJudul, prestasiKejuaraan] = await Promise.all([
    translateText(taglineRaw, lang),
    translateText(rainPlanRaw, lang),
    translateMany(jadwalSorted.map(j => j.lokasi), lang),
    translateMany(berita.map(b => b.judul), lang),
    translateMany(berita.map(b => b.kategori), lang),
    translateMany(berita.map(b => excerpt(b.isi)), lang),
    translateMany(achievements.map(a => a.judul), lang),
    translateMany(achievements.map(a => a.kejuaraan), lang),
  ])

  return (
    <div>
      <ParallaxScene className="relative overflow-hidden bg-[var(--tkd-bg)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="parallax-grid parallax-layer parallax-layer--slow absolute inset-0" />
          <div className="parallax-layer parallax-layer--mid absolute -left-32 top-10 h-80 w-80 rounded-full bg-[var(--tkd-primary)]/[0.08] blur-3xl" />
          <div className="parallax-layer parallax-layer--fast absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[var(--tkd-gold)]/[0.08] blur-3xl" />
          <div className="absolute -left-24 top-16 w-[46rem] rotate-[18deg]">
            <div className="parallax-layer parallax-layer--mid h-28 rounded-full bg-gradient-to-r from-transparent via-[var(--tkd-primary)]/[0.07] to-transparent blur-2xl" />
          </div>
          <div className="absolute -right-28 bottom-16 w-[40rem] -rotate-[14deg]">
            <div className="parallax-layer parallax-layer--fast h-24 rounded-full bg-gradient-to-r from-transparent via-[var(--tkd-gold)]/[0.09] to-transparent blur-2xl" />
          </div>
          <div className="parallax-layer parallax-layer--drift absolute inset-y-0 right-[-5rem] hidden items-center lg:flex">
            <span className="parallax-ghost-word whitespace-nowrap text-[8rem] leading-none xl:text-[9rem]">Taekwondo</span>
          </div>
          <div className="absolute right-0 top-0 hidden h-full w-1/2 place-items-center sm:grid">
            <div className="parallax-layer parallax-layer--slow h-[32rem] w-[32rem] rounded-full border border-[var(--tkd-primary)]/[0.08]" />
          </div>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--tkd-primary-soft)]/40 to-transparent" />
        </div>

        <div className="container-tkd relative grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:py-28">
          <div className="animate-fade-in-up max-w-2xl">
            <span className="eyebrow stage-rise" style={{ '--stage-delay': '60ms' } as CSSProperties}>
              <Sparkles className="h-3.5 w-3.5" />
              UKM {siteName}
            </span>
            <h1 className="stage-rise mt-6 text-[clamp(2.05rem,5.6vw,3.8rem)] leading-[1.05] font-semibold text-[var(--tkd-ink)]" style={{ '--stage-delay': '160ms' } as CSSProperties}>
              {siteSetting(settings, 'home_title', 'Taekwondo UBG,')}
            </h1>
            <p className="stage-rise mt-3 font-heading text-[clamp(1.1rem,2.6vw,1.875rem)] leading-snug font-medium italic text-[var(--tkd-gold-ink)]" style={{ '--stage-delay': '270ms' } as CSSProperties}>
              {siteSetting(settings, 'home_accent', 'GO FIGHT')}
            </p>
            <span className="hero-rule mt-5" aria-hidden="true" />
            <p className="stage-rise mt-6 max-w-xl text-base leading-relaxed text-[var(--tkd-muted)]" style={{ '--stage-delay': '380ms' } as CSSProperties}>
              {tagline}
            </p>

            <div className="stage-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ '--stage-delay': '490ms' } as CSSProperties}>
              <Link href="/daftar" className="btn-primary group">
                {en ? 'Join as a member' : 'Daftar anggota'}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link href="/kontak" className="btn-outline group">
                {en ? 'Contact the team' : 'Hubungi pengurus'}
                <ArrowUpRight className="h-4 w-4 text-[var(--tkd-gold-ink)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            {(carrdLink || channelLink) && (
              <div className="stage-rise mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--tkd-muted)]" style={{ '--stage-delay': '590ms' } as CSSProperties}>
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold-ink)]">{en ? 'Official links' : 'Tautan resmi'}</span>
                {carrdLink && <a href={carrdLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tkd-primary)]"><Link2 className="h-3.5 w-3.5" /> Carrd</a>}
                {channelLink && <a href={channelLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--tkd-primary)]"><Send className="h-3.5 w-3.5" /> {en ? 'WA Channel' : 'Kanal WA'}</a>}
              </div>
            )}
          </div>

          <div className="parallax-layer parallax-layer--lift relative mx-auto w-full max-w-[25rem] lg:max-w-[27rem]">
            <div className="emblem float-soft aspect-square w-full">
              <div className="emblem-glow" />
              <div className="emblem-ring" />
              <div className="emblem-ring emblem-ring--inner" />
              <div className="emblem-core">
                <Image src={logoUrl} alt={`Logo ${siteName}`} width={420} height={420} className="h-auto w-[86%] object-contain" unoptimized priority />
              </div>
            </div>

            {tahunBerdiri && (
              <div className="parallax-layer parallax-layer--slow absolute -left-2 top-8 hidden max-w-[9.5rem] rounded-2xl border border-[var(--tkd-line)] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-26px_rgba(8,19,64,0.45)] backdrop-blur sm:block">
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold-ink)]">{en ? 'Established' : 'Berdiri sejak'}</p>
                <p className="font-heading text-xl font-semibold text-[var(--tkd-primary)]">{tahunBerdiri}</p>
              </div>
            )}
            <div className="parallax-layer parallax-layer--mid absolute -right-1 bottom-10 hidden items-center gap-3 rounded-2xl border border-[var(--tkd-line)] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-26px_rgba(8,19,64,0.45)] backdrop-blur sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><Trophy className="h-4 w-4" /></span>
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-muted)]">{en ? 'Recorded achievements' : 'Prestasi tercatat'}</p>
                <p className="font-heading text-lg font-semibold text-[var(--tkd-ink)]">{jumlahPrestasi}</p>
              </div>
            </div>
            <span className="parallax-layer parallax-layer--slow absolute -right-3 top-24 hidden rounded-full border border-[var(--tkd-line)] bg-white/95 px-3.5 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-primary)] shadow-[0_14px_30px_-22px_rgba(8,19,64,0.5)] backdrop-blur lg:inline-flex">
              Kyorugi
            </span>
            <span className="parallax-layer parallax-layer--mid absolute -left-6 bottom-28 hidden rounded-full border border-[var(--tkd-line)] bg-white/95 px-3.5 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-gold-ink)] shadow-[0_14px_30px_-22px_rgba(8,19,64,0.5)] backdrop-blur lg:inline-flex">
              Poomsae
            </span>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:hidden">
              {tahunBerdiri && (
                <span className="rounded-full border border-[var(--tkd-line)] bg-white/90 px-3 py-1.5 text-xs font-medium text-[var(--tkd-gold-ink)]">
                  {en ? 'Established' : 'Berdiri sejak'} <strong className="font-semibold">{tahunBerdiri}</strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tkd-line)] bg-white/90 px-3 py-1.5 text-xs font-medium text-[var(--tkd-muted)]">
                <Trophy className="h-3.5 w-3.5 text-[var(--tkd-primary)]" />
                <strong className="font-semibold text-[var(--tkd-ink)]">{jumlahPrestasi}</strong> {en ? 'achievements' : 'prestasi'}
              </span>
            </div>
          </div>
        </div>

        <a
          href="#makna"
          className="group absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-primary)] md:flex"
        >
          <span>{en ? 'Explore' : 'Jelajahi'}</span>
          <span className="scroll-cue-line" aria-hidden="true" />
        </a>
      </ParallaxScene>

      <ParallaxScene className="container-tkd pb-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[var(--tkd-primary)] text-white shadow-[0_30px_60px_-40px_rgba(8,19,64,0.75)]">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(206,17,38,0.2),transparent_55%)]" />
              <div className="parallax-grid parallax-grid--dark parallax-layer parallax-layer--slow absolute inset-0 opacity-80" />
              <div className="parallax-layer parallax-layer--fast absolute -left-12 -top-14 h-44 w-44 rounded-full bg-[var(--tkd-gold)]/[0.18] blur-3xl" />
              <div className="parallax-layer parallax-layer--drift absolute inset-y-0 right-0 hidden items-center sm:flex">
                <span className="parallax-ghost-word parallax-ghost-word--light whitespace-nowrap text-[7rem] leading-none">{tahunBerdiri}</span>
              </div>
            </div>
            <div className="relative grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                { value: tahunBerdiri, label: t(lang, 'Tahun berdiri', 'Founded in') },
                { value: jumlahJadwal, label: t(lang, 'Jadwal latihan', 'Training schedules') },
                { value: jumlahPrestasi, label: t(lang, 'Prestasi tercatat', 'Recorded achievements') },
              ].map(item => (
                <div key={item.label} className="px-6 py-8 text-center sm:py-10">
                  <p className="font-heading text-3xl font-semibold text-[var(--tkd-gold-light)] sm:text-4xl">
                    <CountUp value={item.value} />
                  </p>
                  <p className="mt-1.5 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-white/70">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </ParallaxScene>

      <ParallaxScene id="makna" className="meaning-band relative scroll-mt-24 overflow-hidden text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="parallax-grid parallax-grid--dark parallax-layer parallax-layer--slow absolute inset-0" />
          <div className="parallax-layer parallax-layer--mid absolute -left-24 top-0 h-72 w-72 rounded-full bg-[var(--tkd-gold)]/[0.22] blur-3xl" />
          <div className="parallax-layer parallax-layer--fast absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[var(--tkd-primary-soft)]/[0.35] blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--tkd-gold-light)]/50 to-transparent" />
          <div className="parallax-layer parallax-layer--drift absolute inset-y-0 right-6 hidden items-center xl:flex">
            <span className="hanja parallax-ghost-word parallax-ghost-word--light vertical-korean text-[4.5rem] tracking-[0.35em]">태권도</span>
          </div>
          <div className="absolute -left-16 top-1/3 h-[150%] w-24 rotate-[24deg]">
            <div className="parallax-layer parallax-layer--mid h-full w-full bg-gradient-to-b from-transparent via-white/[0.07] to-transparent blur-2xl" />
          </div>
          <div className="absolute -right-10 top-0 h-[150%] w-20 -rotate-[20deg]">
            <div className="parallax-layer parallax-layer--slow h-full w-full bg-gradient-to-b from-transparent via-[var(--tkd-gold)]/[0.16] to-transparent blur-2xl" />
          </div>
          <div className="parallax-layer parallax-layer--mid absolute inset-x-0 bottom-10 hidden justify-center lg:flex">
            <span className="hanja parallax-ghost-word parallax-ghost-word--light whitespace-nowrap text-[11rem] leading-none opacity-60">跆拳道</span>
          </div>
        </div>

        <div className="container-tkd relative py-20 md:py-28">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">
                {en ? 'Philosophy' : 'Filosofi'}
              </span>
              <h2 className="mt-6 text-3xl font-semibold leading-tight sm:text-[2.6rem]">
                {en ? 'More than just a kick.' : 'Lebih dari sekadar tendangan.'}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
                {en ? (
                  <>
                    Taekwondo is made of three words: <strong className="font-semibold text-white">Tae</strong>, <strong className="font-semibold text-white">Kwon</strong>, and <strong className="font-semibold text-white">Do</strong>. Feet that step forward, hands that guard, and a path that shapes character — learned in the dojang, carried for life.
                  </>
                ) : (
                  <>
                    Taekwondo tersusun dari tiga kata: <strong className="font-semibold text-white">Tae</strong>, <strong className="font-semibold text-white">Kwon</strong>, dan <strong className="font-semibold text-white">Do</strong>. Kaki yang melangkah, tangan yang menjaga, dan jalan yang membentuk karakter — dipelajari di dojang, dibawa seumur hidup.
                  </>
                )}
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-0">
            {[
              {
                hanja: '跆',
                roman: 'Tae',
                label: en ? 'Foot' : 'Kaki',
                text: en ? 'Steps and kicks — the foundation for attacking, defending, and moving.' : 'Langkah dan tendangan — dasar untuk menyerang, bertahan, dan bergerak.',
              },
              {
                hanja: '拳',
                roman: 'Kwon',
                label: en ? 'Hand' : 'Tangan',
                text: en ? 'Fists and blocks — techniques trained with control, not just power.' : 'Kepalan dan tangkisan — teknik yang dilatih dengan kendali, bukan sekadar tenaga.',
              },
              {
                hanja: '道',
                roman: 'Do',
                label: en ? 'Way' : 'Jalan',
                text: en ? 'Discipline and attitude — values that stay with you after leaving the mat.' : 'Disiplin dan sikap — nilai yang tetap terbawa setelah keluar dari matras.',
              },
            ].map((item, index) => (
              <Reveal key={item.roman} delay={index * 110}>
                <div className={`group px-4 text-center sm:px-8 ${index > 0 ? 'sm:border-l sm:border-white/10' : ''}`}>
                  <span className={`hanja hanja-ghost parallax-layer block text-[5.5rem] sm:text-[6.5rem] ${index === 1 ? 'parallax-layer--soft-down' : 'parallax-layer--soft-up'}`} aria-hidden="true">{item.hanja}</span>
                  <p className="mt-3 font-heading text-xl font-semibold text-white">
                    {item.roman}
                    <span className="ml-2 text-sm font-medium uppercase tracking-[0.18em] text-[var(--tkd-gold-light)]">{item.label}</span>
                  </p>
                  <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-relaxed text-white/65">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={260}>
            <div className="mt-14 flex items-center gap-5">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--tkd-gold-light)]/40" />
              <span className="text-center text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-white/55">
                {en ? 'Tae · Kwon · Do — one unity in every training session' : 'Tae · Kwon · Do — satu kesatuan dalam setiap latihan'}
              </span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--tkd-gold-light)]/40" />
            </div>
            <p className="mt-4 text-center text-[0.62rem] font-medium uppercase tracking-[0.2em] text-white/35">
              {en ? 'The etymology of 태권도 (跆拳道) refers to World Taekwondo' : 'Etimologi 태권도 (跆拳道) merujuk World Taekwondo'}
            </p>
          </Reveal>
        </div>
      </ParallaxScene>

      <section className="section-shell">
        <div className="container-tkd">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <Reveal>
              <div>
                <span className="eyebrow">{en ? 'Routine' : 'Rutinitas'}</span>
                <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">
                  {en ? 'Regular training, a clear place.' : 'Latihan yang teratur, tempat yang jelas.'}
                </h2>
                <span className="heading-rule" aria-hidden="true" />
                <p className="mt-4 max-w-md leading-relaxed text-[var(--tkd-muted)]">
                  {en
                    ? 'Check the weekly schedule before coming. When it rains, training follows the backup plan agreed by the team.'
                    : 'Cek jadwal mingguan sebelum berangkat. Saat hujan, tempat latihan mengikuti rencana cadangan yang disepakati pengurus.'}
                </p>
                <Link href="/jadwal" className="btn-outline group mt-7">
                  {en ? 'See full schedule' : 'Lihat jadwal lengkap'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>

            <div className="space-y-3">
              {jadwalSorted.length === 0 ? (
                <Reveal>
                  <div className="card-surface p-8 text-center text-[var(--tkd-muted)]">
                    {en ? 'Training schedule is not set yet. Please check back later.' : 'Jadwal latihan belum diatur. Silakan cek kembali nanti.'}
                  </div>
                </Reveal>
              ) : (
                jadwalSorted.map((j, index) => (
                  <Reveal key={j.id} delay={index * 70}>
                    <div className="card-surface card-hover flex items-center gap-5 p-5 sm:p-6">
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[var(--tkd-primary-tint)] text-center">
                        <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[var(--tkd-primary)]">{hariLabel(j.hari, lang).substring(0, 3)}</span>
                        <span className="mt-0.5 flex items-center gap-1 text-[0.65rem] text-[var(--tkd-muted)]"><Clock className="h-3 w-3" />{j.jamMulai}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[var(--tkd-ink)]">{hariLabel(j.hari, lang)}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--tkd-muted)]"><Clock className="h-3.5 w-3.5 shrink-0" />{j.jamMulai} – {j.jamSelesai}{en ? ' WITA' : ''}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--tkd-muted)]"><MapPin className="h-3.5 w-3.5 shrink-0" />{lokasiList[index]}</p>
                      </div>
                    </div>
                  </Reveal>
                ))
              )}
            </div>
          </div>

          {rainPlan && (
            <Reveal>
              <div className="mt-8 flex items-start gap-4 rounded-2xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/60 p-5 sm:p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[var(--tkd-primary)]"><CloudRain className="h-5 w-5" /></span>
                <div>
                  <h3 className="font-semibold text-[var(--tkd-ink)]">{en ? 'Rain plan' : 'Rencana saat hujan'}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{rainPlan}</p>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section-shell pt-0">
        <div className="container-tkd">
          <Reveal>
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="eyebrow">{en ? 'Location' : 'Lokasi'}</span>
                <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Find our dojang' : 'Temukan dojang kami'}</h2>
                <span className="heading-rule" aria-hidden="true" />
                <p className="mt-3 max-w-xl text-[var(--tkd-muted)]">
                  {en ? 'Use the map below to see the training location before you come.' : 'Gunakan peta di bawah untuk melihat posisi lokasi latihan sebelum berangkat.'}
                </p>
              </div>
              <Link href="/kontak" className="link-underline text-sm font-semibold text-[var(--tkd-primary)]">{en ? 'Open contact page' : 'Buka halaman kontak'}</Link>
            </div>
          </Reveal>
          <Reveal>
            <MapEmbed settings={settings} lang={lang} />
          </Reveal>
        </div>
      </section>

      {berita.length > 0 && (
        <section className="section-shell bg-white/60">
          <div className="container-tkd">
            <Reveal>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="eyebrow">{en ? 'Latest updates' : 'Kabar terbaru'}</span>
                  <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'From our dojang' : 'Dari dojang kami'}</h2>
                  <span className="heading-rule" aria-hidden="true" />
                </div>
                <Link href="/berita" className="link-underline hidden shrink-0 text-sm font-semibold text-[var(--tkd-primary)] sm:inline">{en ? 'All news' : 'Semua berita'}</Link>
              </div>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {berita.map((item, index) => (
                <Reveal key={item.id} delay={index * 80}>
                  <Link href={`/berita/${item.slug}`} className="card-surface card-hover group flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[16/10] bg-[var(--tkd-primary)]">
                      {item.gambarUrl ? (
                        <Image src={item.gambarUrl} alt={beritaJudul[index]} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                      ) : (
                        <span className="grid h-full w-full place-items-center text-[var(--tkd-gold-light)]"><Newspaper className="h-8 w-8" /></span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-gold-ink)]">{beritaKategori[index]}</span>
                      <h3 className="mt-1.5 line-clamp-2 font-semibold leading-snug text-[var(--tkd-ink)] transition-colors group-hover:text-[var(--tkd-primary)]">{beritaJudul[index]}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--tkd-muted)]">{beritaExcerpt[index]}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-[var(--tkd-muted)]/80">
                        <span>{formatTanggal(item.tanggalTerbit ?? item.createdAt, lang)}</span>
                        {item.sumberNama && <span className="inline-flex items-center gap-1 text-[var(--tkd-primary)]"><ExternalLink className="h-3 w-3" />{item.sumberNama}</span>}
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {achievements.length > 0 && (
        <ParallaxScene className="section-shell relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="parallax-layer parallax-layer--mid absolute -right-24 top-0 h-72 w-72 rounded-full bg-[var(--tkd-primary)]/[0.05] blur-3xl" />
            <div className="parallax-layer parallax-layer--drift absolute right-0 top-1/2 hidden -translate-y-1/2 lg:flex">
              <span className="parallax-ghost-word whitespace-nowrap text-[6.5rem] leading-none">{en ? 'Achievements' : 'Prestasi'}</span>
            </div>
            <div className="parallax-layer parallax-layer--slow absolute -left-10 bottom-0 h-44 w-44 rounded-full border border-[var(--tkd-gold)]/[0.08]" />
          </div>
          <div className="container-tkd relative">
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="eyebrow">{en ? 'Achievements' : 'Prestasi'}</span>
                  <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Hard work that bears fruit' : 'Kerja keras yang berbuah'}</h2>
                  <span className="heading-rule" aria-hidden="true" />
                  <p className="mt-3 max-w-xl text-[var(--tkd-muted)]">
                    {en ? 'A record of Taekwondo UBG athletes’ achievements in various championships.' : 'Catatan pencapaian atlet Taekwondo UBG di berbagai kejuaraan.'}
                  </p>
                </div>
                <Link href="/prestasi" className="link-underline text-sm font-semibold text-[var(--tkd-primary)]">{en ? 'All achievements' : 'Semua prestasi'}</Link>
              </div>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {achievements.map((a, index) => (
                <Reveal key={a.id} delay={index * 80}>
                  <div className="card-surface card-hover group h-full p-6 text-center">
                    <div className="mx-auto grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-[var(--tkd-primary-tint)]">
                      {a.fotoUrl ? (
                        <Image src={a.fotoUrl} alt={a.namaAtlet} width={64} height={64} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" unoptimized />
                      ) : (
                        <Trophy className="h-6 w-6 text-[var(--tkd-primary)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
                      )}
                    </div>
                    <span className="mt-4 inline-block rounded-full border border-[var(--tkd-line)] px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wide text-[var(--tkd-gold-ink)]">{a.tahun}</span>
                    <h3 className="mt-2 text-[0.98rem] font-semibold leading-snug text-[var(--tkd-ink)]">{prestasiJudul[index]}</h3>
                    <p className="mt-1 text-sm text-[var(--tkd-muted)]">{a.namaAtlet}</p>
                    <p className="mt-0.5 text-xs text-[var(--tkd-primary)]">{prestasiKejuaraan[index]}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </ParallaxScene>
      )}

      <ParallaxScene className="container-tkd pb-16 pt-4">
        <Reveal>
          <div className="hero-gradient hero-texture relative overflow-hidden rounded-[1.75rem] px-6 py-14 text-center text-white sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="parallax-grid parallax-grid--dark parallax-layer parallax-layer--slow absolute inset-0" />
              <div className="parallax-layer parallax-layer--drift absolute inset-y-0 right-0 hidden items-center sm:flex">
                <span className="parallax-ghost-word parallax-ghost-word--light whitespace-nowrap text-[6rem] leading-none">Dojang</span>
              </div>
              <div className="parallax-layer parallax-layer--mid absolute -left-16 -top-10 h-52 w-52 rounded-full bg-[var(--tkd-gold)]/[0.2] blur-3xl" />
              <div className="absolute -right-14 bottom-0 h-40 w-64 rotate-[-16deg]">
                <div className="parallax-layer parallax-layer--fast h-full w-full bg-gradient-to-r from-transparent via-white/[0.08] to-transparent blur-2xl" />
              </div>
            </div>
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[var(--tkd-gold-light)]">
                <CalendarDays className="h-3.5 w-3.5" /> {en ? 'Member registration' : 'Pendaftaran anggota'}
              </span>
              <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">{en ? 'Ready to step onto the mat?' : 'Siap melangkah ke matras?'}</h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                {en
                  ? 'Fill in the registration form. Once submitted, you will receive the next steps and the treasurer’s WhatsApp number for confirmation.'
                  : 'Isi formulir pendaftaran. Setelah terkirim, Anda akan mendapat langkah selanjutnya dan nomor WhatsApp bendahara untuk konfirmasi.'}
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/daftar" className="btn-gold group">
                  {en ? 'Register now' : 'Daftar sekarang'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link href="/kontak" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                  {en ? 'Ask the team' : 'Tanya pengurus'}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </ParallaxScene>
    </div>
  )
}
