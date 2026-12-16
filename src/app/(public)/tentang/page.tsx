import prisma from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, Target, Check, History, ArrowRight } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'
import { groupOfficersByPeriod } from '@/lib/officers'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import OrgChart from '@/components/OrgChart'

export default async function Tentang() {
  const [officers, settings] = await Promise.all([
    prisma.officer.findMany({ orderBy: { urutan: 'asc' } }),
    getSiteSettings(),
  ])
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri')
  const history = siteSetting(settings, 'history_text', siteSetting(settings, 'site_history', 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.'))
  const vision = siteSetting(settings, 'vision_text', siteSetting(settings, 'site_vision', 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.'))
  const missions = siteSetting(settings, 'mission_text', siteSetting(settings, 'site_mission', 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.')).split('\n').map(item => item.trim()).filter(Boolean)
  const periodGroups = groupOfficersByPeriod(officers)
  const aktif = periodGroups[0]
  const arsip = periodGroups.slice(1)
  const periodeAktifValid = aktif && !/^periode belum/i.test(aktif.periode)

  return (
    <div>
      <PageHero
        label="Tentang"
        title={`Tentang ${siteSetting(settings, 'site_name', 'Taekwondo UBG')}`}
        description={siteSetting(settings, 'about_intro', 'Sejarah, visi misi, dan struktur pengurus organisasi UKM.')}
      />

      <section className="section-shell">
        <div className="container-tkd max-w-5xl">
          {tahunBerdiri && (
            <Reveal>
              <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-4 py-1.5 text-sm font-medium text-[var(--tkd-gold-ink)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--tkd-gold)]" />
                Berdiri sejak {tahunBerdiri}
              </p>
            </Reveal>
          )}

          <div className="grid items-start gap-5 md:grid-cols-2">
            <Reveal>
              <div className="card-surface h-full p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><BookOpen className="h-5 w-5" /></span>
                <h2 className="mt-4 text-xl font-semibold text-[var(--tkd-ink)]">Sejarah</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{history}</p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="card-surface h-full p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><Target className="h-5 w-5" /></span>
                <h2 className="mt-4 text-xl font-semibold text-[var(--tkd-ink)]">Visi &amp; Misi</h2>
                <div className="mt-3">
                  <h3 className="text-sm font-semibold text-[var(--tkd-gold-ink)]">Visi</h3>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">{vision}</p>
                </div>
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-[var(--tkd-gold-ink)]">Misi</h3>
                  <ul className="mt-2 space-y-2">
                    {missions.map((mission, index) => (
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

      <section className="pb-20">
        <div className="container-tkd max-w-6xl">
          <Reveal>
            <div className="mb-10 text-center">
              <span className="eyebrow">Struktur</span>
              <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Struktur Pengurus Organisasi</h2>
              <p className="mt-2 text-sm text-[var(--tkd-muted)]">Tim yang berkomitmen mengelola Taekwondo UBG.</p>
            </div>
          </Reveal>
          {!aktif ? (
            <p className="card-surface py-16 text-center text-[var(--tkd-muted)]">Data pengurus belum tersedia.</p>
          ) : (
            <>
              {periodeAktifValid && (
                <Reveal>
                  <div className="mb-8 flex justify-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--tkd-primary)]/15 bg-[var(--tkd-primary-tint)] px-4 py-1.5 text-xs font-semibold text-[var(--tkd-primary)] sm:text-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--tkd-gold)]" />
                      Kepengurusan Aktif · Periode {aktif.periode}
                    </span>
                  </div>
                </Reveal>
              )}
              <Reveal>
                <div className="overflow-x-auto pb-4">
                  <OrgChart officers={aktif.officers} showPeriod={false} className="min-w-[20rem] py-2" />
                </div>
              </Reveal>
              {arsip.length > 0 && (
                <Reveal>
                  <div className="mt-10 flex flex-col items-center">
                    <Link
                      href="/tentang/kepengurusan-sebelumnya"
                      className="group inline-flex items-center gap-2 rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--tkd-primary)] transition hover:border-[var(--tkd-primary)] hover:shadow-[0_14px_30px_-18px_rgba(8,19,64,0.55)]"
                    >
                      <History className="h-4 w-4 shrink-0" aria-hidden />
                      Lihat kepengurusan sebelumnya
                      <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                    <p className="mt-2.5 text-xs text-[var(--tkd-muted)]">
                      Arsip {arsip.length} periode kepengurusan terdahulu
                    </p>
                  </div>
                </Reveal>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
