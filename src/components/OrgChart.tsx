import Image from 'next/image'
import { Crown } from 'lucide-react'

export type OfficerChartItem = {
  id: string
  nama: string
  jabatan: string
  periode?: string | null
  fotoUrl?: string | null
  urutan: number
  parentId: string | null
}

type Accent = { color: string; soft: string; filled?: boolean }

function accentFor(jabatan: string): Accent {
  const value = jabatan.toLowerCase()
  if (value.includes('ketua')) return { color: '#CE1126', soft: '#FBE8EB', filled: true }
  if (value.includes('sekretaris') || value.includes('sekertaris')) return { color: '#3548A8', soft: '#E9EDFA' }
  if (value.includes('bendahara')) return { color: '#CE1126', soft: '#FBE8EB' }
  if (value.includes('pembina') || value.includes('pelatih') || value.includes('koordinator')) return { color: '#101F63', soft: '#E9EDFA' }
  return { color: '#5A6380', soft: '#EEF1F7' }
}

function initials(nama: string) {
  const parts = nama.trim().split(/\s+/).slice(0, 2)
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || '?'
}

function OfficerCard({ officer, compact = false }: { officer: OfficerChartItem; compact?: boolean }) {
  const accent = accentFor(officer.jabatan)
  const showPeriod = Boolean(officer.periode && officer.periode.trim() && !/^periode belum/i.test(officer.periode.trim()))

  return (
    <article
      className={`org-card${accent.filled ? ' org-card--lead' : ''}${compact ? ' org-card--compact' : ''}`}
      style={{ '--org-accent': accent.color, '--org-accent-soft': accent.soft } as React.CSSProperties}
    >
      {accent.filled && (
        <span className="org-crown" aria-hidden>
          <Crown className="h-3.5 w-3.5" />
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

function OfficerNode({ officer, officers, compact }: { officer: OfficerChartItem; officers: OfficerChartItem[]; compact?: boolean }) {
  const children = officers
    .filter(item => item.parentId === officer.id)
    .sort((a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama))

  return (
    <li className="org-node" style={{ '--org-connector': accentFor(officer.jabatan).color } as React.CSSProperties}>
      <OfficerCard officer={officer} compact={compact} />
      {children.length > 0 && (
        <ul className="org-subtree" style={{ '--org-trunk': accentFor(officer.jabatan).color } as React.CSSProperties}>
          {children.map(child => (
            <OfficerNode key={child.id} officer={child} officers={officers} compact={compact} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function OrgChart({ officers, compact = false, className = '' }: { officers: OfficerChartItem[]; compact?: boolean; className?: string }) {
  const roots = officers
    .filter(officer => !officer.parentId)
    .sort((a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama))

  if (officers.length === 0) {
    return <p className="card-surface py-16 text-center text-[var(--tkd-muted)]">Data pengurus belum tersedia.</p>
  }

  if (roots.length === 0) {
    return (
      <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
        {officers.map(officer => <OfficerCard key={officer.id} officer={officer} compact={compact} />)}
      </div>
    )
  }

  return (
    <div className={`org-chart${compact ? ' org-chart--compact' : ''} ${className}`}>
      <ul className="org-tree">
        {roots.map(root => (
          <OfficerNode key={root.id} officer={root} officers={officers} compact={compact} />
        ))}
      </ul>
    </div>
  )
}
