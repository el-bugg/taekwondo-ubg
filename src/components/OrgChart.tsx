import type { CSSProperties } from 'react'
import Image from 'next/image'
import { Award, ScrollText, Shield, Star, Wallet } from 'lucide-react'
import { prodiLabel } from '@/lib/taekwondo'
import { periodeLabel, type Lang } from '@/lib/i18n'
import { officerPhotoUrl } from '@/lib/officers'

export type OfficerChartItem = {
  id: string
  nama: string
  jabatan: string
  jabatanAsli?: string | null
  periode?: string | null
  nim?: string | null
  jurusan?: string | null
  instagram?: string | null
  fotoUrl?: string | null
  urutan: number
}

type Theme = 'lead' | 'vice' | 'secretariat' | 'treasury' | 'advisor' | 'field'

function roleSource(officer: OfficerChartItem) {
  return (officer.jabatanAsli || officer.jabatan || '').toLowerCase()
}

function isVice(value: string) {
  return value.includes('wakil') || value.includes('vice') || value.includes('deputy')
}

function isChair(value: string) {
  return value.includes('ketua') || value.includes('chair')
}

function tierOf(jabatan: string) {
  const value = jabatan.toLowerCase()
  if (isChair(value) && !isVice(value)) return 1
  if (value.includes('sekretaris') || value.includes('sekertaris') || value.includes('secretary') || isVice(value)) return 2
  if (value.includes('bendahara') || value.includes('treasur')) return 3
  return 4
}

function themeFor(jabatan: string): Theme {
  const value = jabatan.toLowerCase()
  if (value.includes('pembina') || value.includes('pelatih') || value.includes('advisor') || value.includes('coach') || value.includes('supervisor')) return 'advisor'
  if (isChair(value) && isVice(value)) return 'vice'
  if (isChair(value)) return 'lead'
  if (value.includes('sekretaris') || value.includes('sekertaris') || value.includes('secretary')) return 'secretariat'
  if (value.includes('bendahara') || value.includes('treasur')) return 'treasury'
  return 'field'
}

function isCoordinator(value: string) {
  return value.includes('koordinator') || value.includes('coordinator')
}

const DIVISION_LABELS: Record<string, { id: string; en: string }> = {
  perlengkapan: { id: 'Perlengkapan', en: 'Equipment' },
  humas: { id: 'Humas', en: 'Public Relations' },
  media: { id: 'Media', en: 'Media' },
}

function divisionOf(officer: OfficerChartItem) {
  const match = roleSource(officer).match(/divisi\s+(.+)$/i)
  return match ? match[1].trim() : null
}

function divisionLabel(raw: string, lang: 'id' | 'en') {
  const known = DIVISION_LABELS[raw.toLowerCase()]
  if (known) return known[lang]
  return raw.replace(/\b\w/g, char => char.toUpperCase())
}

function groupByDivision(items: OfficerChartItem[]) {
  const groups = new Map<string, OfficerChartItem[]>()
  for (const item of items) {
    const division = divisionOf(item)
    if (!division) return null
    const key = division.toLowerCase()
    const list = groups.get(key) ?? []
    list.push(item)
    groups.set(key, list)
  }
  if (groups.size < 2) return null
  return Array.from(groups.entries()).map(([key, officers]) => ({
    key,
    rawLabel: officers[0] ? divisionOf(officers[0]) ?? key : key,
    officers,
  }))
}

function initials(nama: string) {
  const parts = nama.trim().split(/\s+/).slice(0, 2)
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || '?'
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function OfficerCard({
  officer,
  theme,
  compact = false,
  showPeriod = true,
  lang = 'id',
}: {
  officer: OfficerChartItem
  theme: Theme
  compact?: boolean
  showPeriod?: boolean
  lang?: 'id' | 'en'
}) {
  const periodText = officer.periode?.trim() ?? ''
  const periodVisible =
    showPeriod && Boolean(periodText) && !/^periode belum/i.test(periodText)
  const nim = officer.nim?.trim()
  const jurusan = prodiLabel(officer.jurusan, lang)
  const instagram = officer.instagram?.trim()
  const fotoUrl = officerPhotoUrl(officer.nama, officer.fotoUrl)

  return (
    <article className={`org-card org-card--${theme}${compact ? ' org-card--compact' : ''}`}>
      {theme === 'lead' && (
        <span className="org-lead-mark" aria-hidden>
          <Star className="h-3.5 w-3.5" />
        </span>
      )}
      {theme === 'vice' && (
        <span className="org-mark" aria-hidden>
          <Shield className="h-3 w-3" />
        </span>
      )}
      {theme === 'secretariat' && (
        <span className="org-mark" aria-hidden>
          <ScrollText className="h-3 w-3" />
        </span>
      )}
      {theme === 'treasury' && (
        <span className="org-mark" aria-hidden>
          <Wallet className="h-3 w-3" />
        </span>
      )}
      {theme === 'advisor' && (
        <span className="org-mark" aria-hidden>
          <Award className="h-3 w-3" />
        </span>
      )}
      <div className="org-avatar">
        {fotoUrl ? (
          <Image src={fotoUrl} alt={officer.nama} width={96} height={96} className="h-full w-full object-cover" unoptimized />
        ) : (
          <span>{initials(officer.nama)}</span>
        )}
      </div>
      <div className="org-info">
        <p className="org-name">{officer.nama}</p>
        <span className="org-role">{officer.jabatan}</span>
        {periodVisible && <p className="org-period">{periodeLabel(periodText, lang)}</p>}
        {!compact && (nim || jurusan || instagram) && (
          <div className="org-meta">
            {nim && (
              <p className="org-meta-row">
                <span className="org-meta-label">{lang === 'en' ? 'Student ID' : 'NIM'}</span>
                <span>{nim}</span>
              </p>
            )}
            {jurusan && (
              <p className="org-meta-row org-meta-major">{jurusan}</p>
            )}
            {instagram && (
              <a
                href={`https://www.instagram.com/${instagram}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="org-meta-row org-meta-link"
              >
                <InstagramGlyph className="h-3 w-3 shrink-0" />
                <span>@{instagram}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default function OrgChart({
  officers,
  compact = false,
  showPeriod = true,
  className = '',
  lang = 'id',
}: {
  officers: OfficerChartItem[]
  compact?: boolean
  showPeriod?: boolean
  className?: string
  lang?: 'id' | 'en'
}) {
  if (officers.length === 0) {
    return <p className="card-surface py-16 text-center text-[var(--tkd-muted)]">{lang === 'en' ? 'Officer data is not available yet.' : 'Data pengurus belum tersedia.'}</p>
  }

  const tiers = [1, 2, 3, 4]
    .map(level => ({
      level,
      items: officers
        .filter(officer => tierOf(roleSource(officer)) === level)
        .sort((a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama)),
    }))
    .filter(tier => tier.items.length > 0)
    .map(tier => ({ ...tier, divisions: tier.level === 4 ? groupByDivision(tier.items) : null }))

  return (
    <div className={`org-chart${compact ? ' org-chart--compact' : ''} ${className}`}>
      {tiers.map((tier, tierIndex) => (
        <div className="org-tier" key={tier.level}>
          {tier.divisions ? (
            <div className="org-tier-row org-tier-row--wide">
              <div className="org-divisions">
                {tier.divisions.map((division, divisionIndex) => {
                  const coordinators = division.officers.filter(officer => isCoordinator(roleSource(officer)))
                  const members = division.officers.filter(officer => !isCoordinator(roleSource(officer)))
                  const baseDelay = tierIndex * 520 + 420 + divisionIndex * 70
                  return (
                    <div className="org-division" key={division.key} style={{ '--org-delay': `${baseDelay}ms` } as CSSProperties}>
                      <div className="org-division-head">
                        <span className="org-division-kicker">{lang === 'en' ? 'Division' : 'Divisi'}</span>
                        <span className="org-division-name">{divisionLabel(division.rawLabel, lang)}</span>
                      </div>
                      {coordinators.length > 0 && (
                        <div className="org-division-coords">
                          {coordinators.map((officer, index) => (
                            <div
                              className="org-tier-item org-division-coord"
                              key={officer.id}
                              style={{ '--org-delay': `${baseDelay + index * 90}ms` } as CSSProperties}
                            >
                              <OfficerCard
                                officer={officer}
                                theme={themeFor(roleSource(officer))}
                                compact={compact}
                                showPeriod={showPeriod}
                                lang={lang}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      {members.length > 0 && (
                        <div className="org-division-cards">
                          {members.map((officer, index) => (
                            <div
                              className="org-tier-item"
                              key={officer.id}
                              style={{ '--org-delay': `${baseDelay + (coordinators.length + index) * 90}ms` } as CSSProperties}
                            >
                              <OfficerCard
                                officer={officer}
                                theme={themeFor(roleSource(officer))}
                                compact={compact}
                                showPeriod={showPeriod}
                                lang={lang}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="org-tier-row">
              {tier.items.map((officer, index) => (
                <div
                  className="org-tier-item"
                  key={officer.id}
                  style={{ '--org-delay': `${tierIndex * 520 + 420 + index * 110}ms` } as CSSProperties}
                >
                  <OfficerCard
                    officer={officer}
                    theme={themeFor(roleSource(officer))}
                    compact={compact}
                    showPeriod={showPeriod}
                    lang={lang}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
