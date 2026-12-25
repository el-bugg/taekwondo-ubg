import prisma from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, Target, Check, History, ArrowRight } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'
import { groupOfficersByPeriod } from '@/lib/officers'
import PageHero from '@/components/PageHero'
import ParallaxScene from '@/components/ParallaxScene'
import Reveal from '@/components/Reveal'
import OrgChart, { type OfficerChartItem } from '@/components/OrgChart'
import { getLang } from '@/lib/lang-server';
import { translateText, translateMany } from '@/lib/translate'

async function translateOfficers(officers: OfficerChartItem[], lang: 'id' | 'en') {
  const jabatan = await translateMany(officers.map(o => o.jabatan), lang)
  return officers.map((officer, index) => ({ ...officer, jabatanAsli: officer.jabatanAsli ?? officer.jabatan, jabatan: jabatan[index] || officer.jabatan }))
}

export default async function Tentang() {
  const [officers, settings, lang] = await Promise.all([
    prisma.officer.findMany({ orderBy: { urutan: 'asc' } }),
    getSiteSettings(),
    getLang(),
  ])
  const en = lang === 'en'
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri')
  const historyRaw = siteSetting(settings, 'history_text', siteSetting(settings, 'site_history', 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.'))
  const visionRaw = siteSetting(settings, 'vision_text', siteSetting(settings, 'site_vision', 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.'))
  const missionRaw = siteSetting(settings, 'mission_text', siteSetting(settings, 'site_mission', 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.'))
  const missionsRaw = missionRaw.split('\n').map(item => item.trim()).filter(Boolean)
  const aboutRaw = siteSetting(settings, 'about_intro', 'Sejarah, visi misi, dan struktur pengurus organisasi UKM.')

  const [history, vision, missionList, aboutIntro] = await Promise.all([
    translateText(historyRaw, lang),
    translateText(visionRaw, lang),
    translateMany(missionsRaw, lang),
    translateText(aboutRaw, lang),
  ])
  const missionListClean = missionList.map((item, index) => item || missionsRaw[index])

  const periodGroups = groupOfficersByPeriod(officers)
  const aktif = periodGroups[0]
  const arsip = periodGroups.slice(1)
  const periodeAktifValid = aktif && !/^periode belum/i.test(aktif.periode)
  const aktifOfficers = aktif ? await translateOfficers(aktif.officers, lang) : []

  return (
    <div>
      <PageHero
        label={en ? 'About' : 'Tentang'}
        title={en ? `About ${siteSetting(settings, 'site_name', 'Taekwondo UBG')}` : `Tentang ${siteSetting(settings, 'site_name', 'Taekwondo UBG')}`}
        description={aboutIntro}
      />

      <section className="section-shell">
        <div className="container-tkd max-w-5xl">
          {tahunBerdiri && (
            <Reveal>
              <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-4 py-1.5 text-sm font-medium text-[var(--tkd-gold-ink)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--tkd-gold)]" />
                {en ? `Established in ${tahunBerdiri}` : `Berdiri sejak ${tahunBerdiri}`}
              </p>
            </Reveal>
          )}

          <div className="grid items-start gap-5 md:grid-cols-2">
            <Reveal>
              <div className="card-surface h-full p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><BookOpen className="h-5 w-5" /></span>
                <h2 className="mt-4 text-xl font-semibold text-[var(--tkd-ink)]">{en ? 'History' : 'Sejarah'}</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{history}</p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="card-surface h-full p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><Target className="h-5 w-5" /></span>
                <h2 className="mt-4 text-xl font-semibold text-[var(--tkd-ink)]">{en ? 'Vision & Mission' : 'Visi & Misi'}</h2>
                <div className="mt-3">
                  <h3 className="text-sm font-semibold text-[var(--tkd-gold-ink)]">{en ? 'Vision' : 'Visi'}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{vision}</p>
                </div>
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-[var(--tkd-gold-ink)]">{en ? 'Mission' : 'Misi'}</h3>
                  <ul className="mt-2 space-y-2">
                    {missionListClean.map((mission, index) => (
                      <li key={`${index}-${mission}`} className="flex items-start gap-2 text-sm leading-relaxed text-[var(--tkd-muted)]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
                        <span>{mission}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <ParallaxScene className="relative overflow-hidden pb-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="parallax-grid parallax-layer parallax-layer--slow absolute inset-0 opacity-60" />
          <div className="parallax-layer parallax-layer--mid absolute -left-24 top-16 h-72 w-72 rounded-full bg-[var(--tkd-primary)]/[0.05] blur-3xl" />
          <div className="parallax-layer parallax-layer--fast absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[var(--tkd-gold)]/[0.06] blur-3xl" />
          <div className="parallax-layer parallax-layer--drift absolute left-[-2rem] top-10 hidden items-center xl:flex">
            <span className="parallax-ghost-word whitespace-nowrap text-[7rem] leading-none">{en ? 'Team' : 'Tim'}</span>
          </div>
        </div>
        <div className="container-tkd relative max-w-6xl">
          <div className="mb-10 text-center">
            <span className="eyebrow">{en ? 'Structure' : 'Struktur'}</span>
            <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Organizational Structure' : 'Struktur Pengurus Organisasi'}</h2>
            <p className="mt-2 text-sm text-[var(--tkd-muted)]">
              {en ? 'The team committed to managing Taekwondo UBG.' : 'Tim yang berkomitmen mengelola Taekwondo UBG.'}
            </p>
          </div>
          {!aktif ? (
            <p className="card-surface py-16 text-center text-[var(--tkd-muted)]">
              {en ? 'Officer data is not available yet.' : 'Data pengurus belum tersedia.'}
            </p>
          ) : (
            <>
              {periodeAktifValid && (
                <div className="mb-8 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--tkd-primary)]/15 bg-[var(--tkd-primary-tint)] px-4 py-1.5 text-xs font-semibold text-[var(--tkd-primary)] sm:text-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--tkd-gold)]" />
                    {en ? `Active Board · Period ${aktif.periode}` : `Kepengurusan Aktif · Periode ${aktif.periode}`}
                  </span>
                </div>
              )}
              <div className="org-stage is-visible">
                <div className="overflow-x-auto pb-4">
                  <OrgChart officers={aktifOfficers} showPeriod={false} className="min-w-0 py-2" lang={lang} />
                </div>
              </div>
            </>
          )}
          <div className="mt-10 flex flex-col items-center">
            <Link
              href="/tentang/kepengurusan-sebelumnya"
              className="group inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--tkd-primary)] transition hover:border-[var(--tkd-primary)] hover:shadow-[0_14px_30px_-18px_rgba(8,19,64,0.55)]"
            >
              <History className="h-4 w-4 shrink-0" aria-hidden />
              {en ? 'View previous boards' : 'Lihat kepengurusan sebelumnya'}
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <p className="mt-2.5 text-xs text-[var(--tkd-muted)]">
              {arsip.length > 0
                ? en
                  ? `Archive of ${arsip.length} previous board periods`
                  : `Arsip ${arsip.length} periode kepengurusan terdahulu`
                : en
                  ? 'Archive of previous board periods'
                  : 'Arsip kepengurusan periode sebelumnya'}
            </p>
          </div>
        </div>
      </ParallaxScene>
    </div>
  )
}
