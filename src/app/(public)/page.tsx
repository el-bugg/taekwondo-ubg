import type { CSSProperties } from 'react'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  Newspaper,
  Link2,
  Send,
  ExternalLink,
} from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import Reveal from '@/components/Reveal'
import MapEmbed from '@/components/MapEmbed'
import ParallaxScene from '@/components/ParallaxScene'
import Emblem3D from '@/components/Emblem3D'
import CountUp from '@/components/CountUp'
import AchievementCard from '@/components/AchievementCard'
import { hariLabel, formatTanggal, t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { translateText, translateMany } from '@/lib/translate'
import { normalizeTingkat, rankTingkat, detailJudul } from '@/lib/prestasi'
import { maskNim } from '@/lib/privacy'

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
    prisma.achievement.findMany({ orderBy: [{ tanggal: 'desc' }, { tahun: 'desc' }, { judul: 'asc' }] }),
    prisma.trainingSchedule.findMany(),
    Promise.all([
      prisma.achievement.count(),
      prisma.trainingSchedule.count(),
      prisma.member.count(),
    ]),
    getSiteSettings(),
    getLang(),
  ])

  const en = lang === 'en'
  const [jumlahPrestasi, jumlahJadwal, jumlahAnggota] = counts
  const achievementsSorted = [...achievements]
    .sort((a, b) => {
      const levelDiff = rankTingkat(normalizeTingkat(a.tingkat, a.kejuaraan)) - rankTingkat(normalizeTingkat(b.tingkat, b.kejuaraan))
      if (levelDiff !== 0) return levelDiff
      const timeA = a.tanggal ? a.tanggal.getTime() : Date.UTC(a.tahun, 0, 1)
      const timeB = b.tanggal ? b.tanggal.getTime() : Date.UTC(b.tahun, 0, 1)
      return timeB - timeA || a.judul.localeCompare(b.judul, 'id')
    })
    .slice(0, 3)
  const jadwalSorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))

  const siteName = siteSetting(settings, 'site_name', 'Taekwondo UBG')
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri', '2012')
  const logoUrl = siteSetting(settings, 'site_logo', '/logo.jpg')
  const heroLogoUrl = logoUrl === '/logo.jpg' ? '/logo-3d.png' : logoUrl
  const carrdLink = siteSetting(settings, 'carrd_url', siteSetting(settings, 'link_carrd', defaultOfficialLinks.carrd))
  const channelLink = siteSetting(settings, 'wa_channel', siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel))
  const taglineRaw = siteSetting(settings, 'home_tagline', 'Pusat informasi resmi UKM Taekwondo Universitas Bumigora: jadwal latihan, prestasi, berita, dan pendaftaran anggota baru.')
  const homeTitle = siteSetting(settings, 'home_title', 'Taekwondo UBG,')
  const homeAccent = siteSetting(settings, 'home_accent', 'GO FIGHT')
  const memberCountRaw = siteSetting(settings, 'member_count', '').trim()
  const memberCountManual = /^\d{1,5}$/.test(memberCountRaw) && Number(memberCountRaw) > 0 ? memberCountRaw : ''
  const memberCount = jumlahAnggota > 0 ? String(jumlahAnggota) : memberCountManual
  const statItems = [
    { value: tahunBerdiri, label: t(lang, 'Tahun berdiri', 'Founded in') },
    { value: jumlahJadwal, label: t(lang, 'Jadwal latihan', 'Training schedules') },
    { value: jumlahPrestasi, label: t(lang, 'Prestasi tercatat', 'Recorded achievements') },
    ...(memberCount ? [{ value: memberCount, label: t(lang, 'Anggota tercatat', 'Recorded members') }] : []),
  ]
  const hasFourthStat = statItems.length === 4

  const [tagline, lokasiList, beritaJudul, beritaKategori, beritaExcerpt, prestasiDetail, prestasiKejuaraan, prestasiKategori, prestasiDeskripsi] = await Promise.all([
    translateText(taglineRaw, lang),
    translateMany(jadwalSorted.map(j => j.lokasi), lang),
    translateMany(berita.map(b => b.judul), lang),
    translateMany(berita.map(b => b.kategori), lang),
    translateMany(berita.map(b => excerpt(b.isi)), lang),
    translateMany(achievementsSorted.map(a => detailJudul(a.judul)), lang),
    translateMany(achievementsSorted.map(a => a.kejuaraan), lang),
    translateMany(achievementsSorted.map(a => a.kategori), lang),
    translateMany(achievementsSorted.map(a => a.deskripsi ?? ''), lang),
  ])

  return (
    <div>
      <ParallaxScene className="relative overflow-hidden bg-[var(--tkd-bg)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="hero-band parallax-layer parallax-layer--slow" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-[var(--tkd-line)]" />
        </div>

        <div className="container-tkd relative grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:py-28">
          <div className="animate-fade-in-up max-w-2xl">
            <span className="eyebrow stage-rise" style={{ '--stage-delay': '60ms' } as CSSProperties}>
              UKM {siteName}
            </span>
            <h1 className="stage-rise mt-5 text-[clamp(2.3rem,6.2vw,4.2rem)] leading-[1.02] font-semibold text-[var(--tkd-ink)]" style={{ '--stage-delay': '160ms' } as CSSProperties}>
              {homeTitle}
            </h1>
            <p className="stage-rise mt-2 font-heading text-[clamp(1.2rem,2.7vw,1.9rem)] leading-none font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold)]" style={{ '--stage-delay': '270ms' } as CSSProperties}>
              {homeAccent}
            </p>
            <span className="hero-rule mt-6" aria-hidden="true" />
            <p className="stage-rise mt-6 max-w-xl text-base leading-relaxed text-[var(--tkd-muted)]" style={{ '--stage-delay': '380ms' } as CSSProperties}>
              {tagline}
            </p>

            <div className="stage-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ '--stage-delay': '490ms' } as CSSProperties}>
              <Link href="/daftar" className="btn-primary group">
                {en ? 'Join as a member' : 'Daftar anggota'}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link href="/kontak" className="btn-outline group">
                {en ? 'Contact the team' : 'Hubungi pengurus'}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {(carrdLink || channelLink) && (
              <div className="stage-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium" style={{ '--stage-delay': '590ms' } as CSSProperties}>
                {carrdLink && <a href={carrdLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-primary)]"><Link2 className="h-3.5 w-3.5" /> Carrd</a>}
                {channelLink && <a href={channelLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-primary)]"><Send className="h-3.5 w-3.5" /> {en ? 'WA Channel' : 'Kanal WA'}</a>}
              </div>
            )}
          </div>

          <div className="parallax-layer parallax-layer--lift relative mx-auto w-full max-w-[22rem] lg:max-w-[25rem]">
            <Emblem3D src={heroLogoUrl} alt={`Logo ${siteName}`} />

            {tahunBerdiri && (
              <div className="parallax-layer parallax-layer--slow float-soft card-surface absolute -left-3 top-6 hidden px-4 py-3 sm:block">
                <p className="text-xs font-medium text-[var(--tkd-muted)]">{en ? 'Established' : 'Berdiri sejak'}</p>
                <p className="mt-0.5 font-heading text-2xl font-semibold leading-none text-[var(--tkd-ink)]">{tahunBerdiri}</p>
              </div>
            )}
            <div className="parallax-layer parallax-layer--mid float-soft float-soft--late card-surface absolute -right-3 bottom-8 hidden max-w-[9.5rem] px-4 py-3 sm:block">
              <p className="text-xs font-medium text-[var(--tkd-muted)]">{en ? 'Achievements' : 'Prestasi tercatat'}</p>
              <p className="mt-0.5 font-heading text-2xl font-semibold leading-none text-[var(--tkd-ink)]">{jumlahPrestasi}</p>
            </div>
            <div className="mt-5 flex items-stretch justify-center gap-8 text-center sm:hidden">
              {tahunBerdiri && (
                <div>
                  <p className="font-heading text-2xl font-semibold leading-none text-[var(--tkd-ink)]">{tahunBerdiri}</p>
                  <p className="mt-1 text-xs text-[var(--tkd-muted)]">{en ? 'Established' : 'Berdiri sejak'}</p>
                </div>
              )}
              <span className="w-px bg-[var(--tkd-line)]" aria-hidden="true" />
              <div>
                <p className="font-heading text-2xl font-semibold leading-none text-[var(--tkd-ink)]">{jumlahPrestasi}</p>
                <p className="mt-1 text-xs text-[var(--tkd-muted)]">{en ? 'Achievements' : 'Prestasi tercatat'}</p>
              </div>
            </div>
          </div>
        </div>
      </ParallaxScene>

      <section className="container-tkd pb-6">
        <Reveal>
          <div className={`grid overflow-hidden rounded-[1.75rem] border border-[var(--tkd-line)]/80 bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFF_100%)] shadow-[var(--tkd-shadow-soft)] ${hasFourthStat ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 divide-y divide-[var(--tkd-line)]/80 sm:grid-cols-3 sm:divide-x sm:divide-y-0'}`}>
            {statItems.map((item, index) => (
              <div
                key={item.label}
                className={`text-center transition-colors duration-300 hover:bg-[var(--tkd-primary-tint)]/40 ${hasFourthStat ? `border-[var(--tkd-line)]/80 px-4 py-8 sm:px-6 ${index % 2 === 0 ? 'border-r' : ''} ${index < 2 ? 'border-b lg:border-b-0' : ''} ${index === 1 || index === 2 ? 'lg:border-r' : ''}` : 'px-6 py-8'}`}
              >
                <p className="font-heading text-4xl font-bold leading-none text-[var(--tkd-primary)]">
                  <CountUp value={item.value} />
                </p>
                <p className="mt-2 text-sm text-[var(--tkd-muted)]">{item.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <ParallaxScene id="makna" className="soft-panel-dark dark-surface relative scroll-mt-24 overflow-hidden text-white">
        <div className="container-tkd relative py-20 md:py-28">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">
                {en ? 'Philosophy' : 'Filosofi'}
              </span>
              <h2 className="mt-4 text-3xl font-semibold leading-tight sm:text-[2.75rem]">
                {en ? 'More than just a kick.' : 'Lebih dari sekadar tendangan.'}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[0.95rem] leading-relaxed text-white/70 sm:text-base">
                {en ? (
                  <>
                    Taekwondo comes from three words: <strong className="font-semibold text-white">Tae</strong>, <strong className="font-semibold text-white">Kwon</strong>, and <strong className="font-semibold text-white">Do</strong>. Feet that step forward, hands that guard, and a path that shapes character.
                  </>
                ) : (
                  <>
                    Taekwondo tersusun dari tiga kata: <strong className="font-semibold text-white">Tae</strong>, <strong className="font-semibold text-white">Kwon</strong>, dan <strong className="font-semibold text-white">Do</strong>. Kaki yang melangkah, tangan yang menjaga, dan jalan yang membentuk karakter.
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
                text: en ? 'Discipline and attitude — values that stay with you after training.' : 'Disiplin dan sikap — nilai yang tetap terbawa setelah selesai latihan.',
              },
            ].map((item, index) => (
              <Reveal key={item.roman} delay={index * 110}>
                <div className={`px-4 text-center sm:px-8 ${index > 0 ? 'sm:border-l sm:border-white/10' : ''}`}>
                  <span className={`hanja parallax-layer block text-[4.5rem] text-[var(--tkd-gold-light)] sm:text-[5.25rem] ${index === 1 ? 'parallax-layer--soft-down' : 'parallax-layer--soft-up'}`} aria-hidden="true">{item.hanja}</span>
                  <p className="mt-3 font-heading text-2xl font-semibold text-white">
                    {item.roman}
                    <span className="ml-2 text-sm font-medium uppercase tracking-[0.16em] text-[var(--tkd-gold-light)]">{item.label}</span>
                  </p>
                  <p className="mx-auto mt-2 max-w-[16rem] text-sm leading-relaxed text-white/65">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </ParallaxScene>

      <section className="section-shell">
        <div className="container-tkd">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <Reveal>
              <div>
                <span className="eyebrow">{en ? 'Schedule' : 'Jadwal'}</span>
                <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">
                  {en ? 'Weekly training schedule' : 'Jadwal latihan mingguan'}
                </h2>
                <span className="heading-rule" aria-hidden="true" />
                <p className="mt-4 max-w-md leading-relaxed text-[var(--tkd-muted)]">
                  {en ? 'Check the schedule before you come to the dojang.' : 'Cek jadwal sebelum berangkat ke dojang.'}
                </p>
                <Link href="/jadwal" className="btn-outline group mt-7">
                  {en ? 'Full schedule' : 'Jadwal lengkap'}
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
                    <Link href="/jadwal" className="card-surface card-hover group flex items-center gap-4 p-5 sm:gap-6 sm:p-6">
                      <div className="min-w-[4.75rem] sm:grid sm:min-w-[6.5rem] sm:place-items-center sm:rounded-2xl sm:bg-[var(--tkd-primary-tint)]/70 sm:px-4 sm:py-3">
                        <p className="font-heading text-2xl font-bold leading-none text-[var(--tkd-primary)] sm:text-[1.75rem]">{hariLabel(j.hari, lang)}</p>
                      </div>
                      <span className="hidden h-10 w-px bg-[var(--tkd-line)] sm:block" aria-hidden="true" />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="flex items-center gap-1.5 text-sm font-medium text-[var(--tkd-ink)]">
                          <Clock className="h-4 w-4 shrink-0 text-[var(--tkd-primary)]" aria-hidden="true" />
                          {j.jamMulai} – {j.jamSelesai}{en ? ' WITA' : ''}
                        </p>
                        <p className="flex items-start gap-1.5 text-sm text-[var(--tkd-muted)]">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" aria-hidden="true" />
                          <span>{lokasiList[index]}</span>
                        </p>
                      </div>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--tkd-muted)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--tkd-primary)]" aria-hidden="true" />
                    </Link>
                  </Reveal>
                ))
              )}
            </div>
          </div>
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
                  {en ? 'See the training spot on the map before you come.' : 'Lihat lokasi latihan di peta sebelum berangkat.'}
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
        <section className="section-shell">
          <div className="container-tkd">
            <div className="rounded-[clamp(1.5rem,2.8vw,2.5rem)] border border-[var(--tkd-line)]/80 bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFF_100%)] px-5 py-12 shadow-[var(--tkd-shadow-soft)] sm:px-8 md:px-10 md:py-14">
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
                      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--tkd-gold-ink)]">{beritaKategori[index]}</span>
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
          </div>
        </section>
      )}

      {achievementsSorted.length > 0 && (
        <section className="section-shell">
          <div className="container-tkd">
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

            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {achievementsSorted.map((a, index) => {
                const kejuaraan = prestasiKejuaraan[index] || a.kejuaraan
                const kategori = prestasiKategori[index] || a.kategori
                return (
                  <Reveal key={a.id} delay={index * 80} className="h-full">
                    <AchievementCard
                      item={{
                        id: a.id,
                        judul: a.judul,
                        kejuaraan,
                        kategori,
                        namaAtlet: a.namaAtlet,
                        nim: maskNim(a.nim) || null,
                        jurusan: a.jurusan,
                        instagram: a.instagram,
                        fotoUrl: a.fotoUrl,
                        deskripsi: prestasiDeskripsi[index] || a.deskripsi || null,
                        beritaUrl: a.beritaUrl,
                      }}
                      detail={prestasiDetail[index] || detailJudul(a.judul)}
                      kejuaraan={kejuaraan}
                      kategori={kategori}
                      lang={lang}
                      showKejuaraan
                    />
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <ParallaxScene className="container-tkd pb-16 pt-4">
        <Reveal>
          <div className="dark-surface relative overflow-hidden rounded-[2rem] px-6 py-12 text-white shadow-[0_30px_70px_-45px_rgba(8,19,64,0.6)] sm:rounded-[2.5rem] sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="parallax-layer parallax-layer--slow absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="parallax-layer parallax-layer--mid absolute bottom-[-4.5rem] right-20 h-40 w-40 rounded-full bg-[var(--tkd-gold)]/15" />
            </div>
            <div className="relative mx-auto max-w-2xl text-center">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">
                {en ? 'Member registration' : 'Pendaftaran anggota'}
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-[2.25rem]">
                {en ? 'Ready to join UKM Taekwondo UBG?' : 'Siap bergabung dengan UKM Taekwondo UBG?'}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                {en
                  ? 'Fill in the registration form and we will guide you through the next steps.'
                  : 'Isi formulir pendaftaran dan kami akan memandu langkah selanjutnya.'}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/daftar" className="btn-gold group">
                  {en ? 'Register now' : 'Daftar sekarang'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link href="/kontak" className="btn-on-dark group">
                  {en ? 'Ask the team' : 'Tanya pengurus'}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </ParallaxScene>
    </div>
  )
}
