import Image from 'next/image'
import { Crown, ScrollText, Wallet } from 'lucide-react'

export type OfficerChartItem = {
  id: string
  nama: string
  jabatan: string
  periode?: string | null
  fotoUrl?: string | null
  urutan: number
}

type Accent = { color: string; soft: string }

const fieldAccents: Accent[] = [
  { color: '#101F63', soft: '#E9EDFA' },
  { color: '#CE1126', soft: '#FBE8EB' },
  { color: '#3548A8', soft: '#EDF0FC' },
  { color: '#8A1538', soft: '#F7E6EA' },
]

function tierOf(jabatan: string) {
  const value = jabatan.toLowerCase()
  if (value.includes('ketua') && !value.includes('wakil')) return 1
  if (value.includes('sekretaris') || value.includes('sekertaris') || value.includes('wakil ketua')) return 2
  if (value.includes('bendahara')) return 3
  return 4
}

function accentFor(tier: number, index: number): Accent {
  if (tier === 1) return { color: '#CE1126', soft: '#FBE8EB' }
  if (tier === 2) return { color: '#101F63', soft: '#E9EDFA' }
  if (tier === 3) return { color: '#CE1126', soft: '#FBE8EB' }
  return fieldAccents[index % fieldAccents.length]
}

function initials(nama: string) {
  const parts = nama.trim().split(/\s+/).slice(0, 2)
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || '?'
}

function OfficerCard({ officer, tier, index, compact = false }: { officer: OfficerChartItem; tier: number; index: number; compact?: boolean }) {
  const accent = accentFor(tier, index)
  const showPeriod = Boolean(officer.periode && officer.periode.trim() && !/^periode belum/i.test(officer.periode.trim()))
  const variant =
    tier === 1 ? 'org-card--lead' : tier === 2 ? 'org-card--secretariat' : tier === 3 ? 'org-card--treasury' : 'org-card--field'

  return (
    <article
      className={`org-card ${variant}${compact ? ' org-card--compact' : ''}`}
      style={{ '--org-accent': accent.color, '--org-accent-soft': accent.soft } as React.CSSProperties}
    >
      {tier === 1 && (
        <span className="org-crown" aria-hidden>
          <Crown className="h-3.5 w-3.5" />
        </span>
      )}
      {tier === 2 && (
        <span className="org-mark org-mark--navy" aria-hidden>
          <ScrollText className="h-3 w-3" />
        </span>
      )}
      {tier === 3 && (
        <span className="org-mark org-mark--red" aria-hidden>
          <Wallet className="h-3 w-3" />
        </span>
      )}
      <div className="org-avatar">
        {officer.fotoUrl ? (
          <Image src={officer.fotoUrl} alt={officer.nama} width={96} height={96} className="h-full w-full object-cover" unoptimized />
        ) : (
          <span>{initials(officer.nama)}</span>
        )}
      </div>
      <div className="org-info">
        <p className="org-name">{officer.nama}</p>
        <span className="org-role">{officer.jabatan}</span>
        {showPeriod && <p className="org-period">{officer.periode}</p>}
      </div>
    </article>
  )
}

export default function OrgChart({ officers, compact = false, className = '' }: { officers: OfficerChartItem[]; compact?: boolean; className?: string }) {
  if (officers.length === 0) {
    return <p className="card-surface py-16 text-center text-[var(--tkd-muted)]">Data pengurus belum tersedia.</p>
  }

  const tiers = [1, 2, 3, 4].map(level => ({
    level,
    items: officers
      .filter(officer => tierOf(officer.jabatan) === level)
      .sort((a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama)),
  }))

  return (
    <div className={`org-chart${compact ? ' org-chart--compact' : ''} ${className}`}>
      {tiers.map(tier => tier.items.length > 0 && (
        <div className="org-tier" key={tier.level}>
          <div className="org-tier-row">
            {tier.items.map((officer, index) => (
              <div className="org-tier-item" key={officer.id}>
                <OfficerCard officer={officer} tier={tier.level} index={index} compact={compact} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
