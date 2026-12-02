import prisma from '@/lib/prisma'
import Image from 'next/image'
import { BookOpen, Target, Check } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

type OfficerType = {
  id: string; nama: string; jabatan: string; periode: string;
  fotoUrl: string | null; urutan: number; parentId: string | null;
}

function OfficerCard({ officer, level = 0 }: { officer: OfficerType, level?: number }) {
  const ringClass = level === 0
    ? 'ring-4 ring-[var(--tkd-gold)]'
    : 'ring-2 ring-[var(--tkd-line)]'

  return (
    <div className="relative z-10 flex w-[150px] flex-col items-center rounded-2xl border border-[var(--tkd-line)] bg-[var(--tkd-surface)] p-4 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:w-[170px]">
      {officer.fotoUrl ? (
        <div className={`relative mb-3 h-16 w-16 overflow-hidden rounded-full bg-[var(--tkd-primary-tint)] ${ringClass}`}>
          <Image src={officer.fotoUrl} alt={officer.nama} fill className="object-cover" unoptimized />
        </div>
      ) : (
        <div className={`mb-3 grid h-16 w-16 place-items-center rounded-full bg-[var(--tkd-primary-tint)] font-heading text-xl font-semibold text-[var(--tkd-primary)] ${ringClass}`}>
          {officer.nama.charAt(0).toUpperCase()}
        </div>
      )}
      <h3 className="text-sm font-semibold leading-snug text-[var(--tkd-ink)]">{officer.nama}</h3>
      <p className="mt-1 text-xs font-medium text-[var(--tkd-gold-ink)]">{officer.jabatan}</p>
    </div>
  )
}

function OfficerNode({ officer, officers, level = 0 }: { officer: OfficerType; officers: OfficerType[], level?: number }) {
  const children = officers.filter(o => o.parentId === officer.id).sort((a, b) => a.urutan - b.urutan)

  return (
    <div className="relative flex flex-col items-center">
      <OfficerCard officer={officer} level={level} />
      {children.length > 0 && (
        <>
          <div className="h-8 w-px bg-[var(--tkd-line)]" />
          <div className="relative flex w-full items-start justify-center">
            {children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-[var(--tkd-line)]"
                style={{
                  left: 'calc(50% / ' + children.length + ' + 1rem)',
                  right: 'calc(50% / ' + children.length + ' + 1rem)',
                  width: 'calc(100% - 100% / ' + children.length + ')'
                }}
              />
            )}
            <div className="flex w-full items-start justify-center gap-4">
              {children.map((child, i) => (
                <div key={child.id} className="relative flex flex-1 flex-col items-center">
                  {children.length > 1 && (
                    <div
                      className="absolute top-0 h-px bg-[var(--tkd-line)]"
                      style={{
                        left: i === 0 ? '50%' : '0',
                        right: i === children.length - 1 ? '50%' : '0',
                      }}
                    />
                  )}
                  <div className="relative flex h-8 w-full justify-center">
                    <div className="relative h-full w-px bg-[var(--tkd-line)]" />
                  </div>
                  <OfficerNode officer={child} officers={officers} level={level + 1} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default async function Tentang() {
  const [officers, settings] = await Promise.all([
    prisma.officer.findMany({ orderBy: { urutan: 'asc' } }),
    getSiteSettings(),
  ])
  const roots = officers.filter(o => !o.parentId)
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri')
  const missions = siteSetting(settings, 'site_mission', 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.').split('\n').map(item => item.trim()).filter(Boolean)

  return (
    <div>
      <PageHero
        label="Tentang"
        title={`Tentang ${siteSetting(settings, 'site_name', 'Taekwondo UBG')}`}
        description={siteSetting(settings, 'about_intro', 'Sejarah, visi misi, dan susunan pengurus UKM.')}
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
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">
                  {siteSetting(settings, 'site_history', 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.')}
                </p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="card-surface h-full p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><Target className="h-5 w-5" /></span>
                <h2 className="mt-4 text-xl font-semibold text-[var(--tkd-ink)]">Visi &amp; Misi</h2>
                <div className="mt-3">
                  <h3 className="text-sm font-semibold text-[var(--tkd-gold-ink)]">Visi</h3>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--tkd-muted)]">
                    {siteSetting(settings, 'site_vision', 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.')}
                  </p>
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
              <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Susunan Pengurus</h2>
              <p className="mt-2 text-sm text-[var(--tkd-muted)]">Tim yang berkomitmen mengelola Taekwondo UBG.</p>
            </div>
          </Reveal>
          {officers.length === 0 ? (
            <p className="card-surface py-16 text-center text-[var(--tkd-muted)]">Data pengurus belum tersedia.</p>
          ) : roots.length > 0 ? (
            <Reveal>
              <div className="overflow-x-auto pb-4">
                <div className="mx-auto flex min-w-max flex-wrap justify-center gap-10 py-2">
                  {roots.map(root => (
                    <OfficerNode key={root.id} officer={root} officers={officers} />
                  ))}
                </div>
              </div>
            </Reveal>
          ) : (
            <div className="flex flex-wrap justify-center gap-5">
              {officers.map((officer) => (
                <OfficerCard key={officer.id} officer={officer} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
