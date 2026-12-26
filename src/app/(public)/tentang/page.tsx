import prisma from '@/lib/prisma'
import Link from 'next/link'
import type { Metadata } from 'next'
import { BookOpen, Target, Check, History, ArrowRight, FileText, Download } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'
import { groupOfficersByPeriod } from '@/lib/officers'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import OrgChart, { type OfficerChartItem } from '@/components/OrgChart'
import { getLang } from '@/lib/lang-server';
import { periodeLabel } from '@/lib/i18n'
import { translateText, translateMany } from '@/lib/translate'
import { maskNim } from '@/lib/privacy'

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'About',
        description: 'History, vision and mission, and the organizational structure of UKM Taekwondo Universitas Bumigora.',
      }
    : {
        title: 'Tentang',
        description: 'Sejarah, visi misi, dan struktur pengurus organisasi UKM Taekwondo Universitas Bumigora.',
      }
}

async function translateOfficers(officers: OfficerChartItem[], lang: 'id' | 'en') {
  const jabatan = await translateMany(officers.map(o => o.jabatan), lang)
  return officers.map((officer, index) => ({ ...officer, nim: maskNim(officer.nim) || null, jabatanAsli: officer.jabatanAsli ?? officer.jabatan, jabatan: jabatan[index] || officer.jabatan }))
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
              <p className="mb-8 text-sm font-medium text-[var(--tkd-gold-ink)]">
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

          <Reveal delay={140}>
            <div className="card-surface mt-5 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><FileText className="h-5 w-5" /></span>
                <div>
                  <h2 className="text-lg font-semibold text-[var(--tkd-ink)]">{en ? 'Articles of Association & Bylaws (AD/ART)' : 'Anggaran Dasar & Anggaran Rumah Tangga (AD/ART)'}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--tkd-muted)]">
                    {en ? 'The official, final version of the UKM Taekwondo UBG AD/ART for members and partners.' : 'Versi final AD/ART resmi UKM Taekwondo UBG untuk anggota dan mitra.'}
                  </p>
                </div>
              </div>
              <a
                href="/dokumen/ad-art-ukm-taekwondo-ubg.pdf"
                download="AD_ART_UKM_Taekwondo_UBG.pdf"
                className="btn-outline btn-sm shrink-0"
              >
                <Download className="h-4 w-4" />
                {en ? 'Download PDF' : 'Unduh PDF'}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-tkd max-w-6xl">
          <div className="mb-10 text-center">
            <span className="eyebrow">{en ? 'Structure' : 'Struktur'}</span>
            <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Organizational Structure' : 'Struktur Pengurus Organisasi'}</h2>
            <span className="heading-rule heading-rule--center" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--tkd-muted)]">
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
                  <span className="text-xs font-semibold text-[var(--tkd-primary)] sm:text-sm">
                    {en
                      ? `Active Board · Period ${periodeLabel(aktif.periode, lang)}`
                      : `Kepengurusan Aktif · Periode ${periodeLabel(aktif.periode, lang)}`}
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
              className="btn-outline group"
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
      </section>
    </div>
  )
}
