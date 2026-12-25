'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Funnel, RotateCcw, X } from 'lucide-react'
import type { Lang } from '@/lib/i18n'

export type GalleryFilterState = {
  tahun?: string
  bulan?: string
  tanggal?: string
}

export default function GalleryFilter({
  years,
  months,
  days,
  active,
  lang = 'id',
}: {
  years: number[]
  months: { value: number; label: string }[]
  days: number[]
  active: GalleryFilterState
  lang?: Lang
}) {
  const en = lang === 'en'
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const pieces = [
    active.tahun ? `${en ? 'Year' : 'Tahun'} ${active.tahun}` : '',
    active.bulan ? months.find(month => String(month.value) === active.bulan)?.label ?? `${en ? 'Month' : 'Bulan'} ${active.bulan}` : '',
    active.tanggal ? `${en ? 'Date' : 'Tanggal'} ${active.tanggal}` : '',
  ].filter(Boolean)
  const hasActive = pieces.length > 0

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const apply = (key: 'tahun' | 'bulan' | 'tanggal', value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    if (key === 'tahun') {
      params.delete('bulan')
      params.delete('tanggal')
    }
    if (key === 'bulan') params.delete('tanggal')
    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const reset = () => {
    router.push(pathname, { scroll: false })
  }

  return (
    <div className="mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen(value => !value)}
          aria-expanded={open}
          aria-controls="filter-galeri"
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
            hasActive || open
              ? 'border-[var(--tkd-primary)] bg-[var(--tkd-primary)] text-white'
              : 'border-[var(--tkd-line)] bg-[var(--tkd-surface)] text-[var(--tkd-primary)] hover:border-[var(--tkd-primary)]'
          }`}
        >
          <Funnel className="h-4 w-4" aria-hidden />
          Filter
          {hasActive && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[0.65rem] font-bold text-[var(--tkd-primary)]">
              {pieces.length}
            </span>
          )}
        </button>

        {hasActive && (
          <div className="flex flex-wrap items-center gap-2">
            {pieces.map(piece => (
              <span key={piece} className="chip chip-muted inline-flex items-center gap-1">
                {piece}
              </span>
            ))}
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--tkd-primary)] transition-colors hover:text-[var(--tkd-primary-dark)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Reset
            </button>
          </div>
        )}
      </div>

      {open && (
        <div id="filter-galeri" className="mt-3 rounded-2xl border border-[var(--tkd-line)] bg-white p-4 shadow-[0_18px_40px_-34px_rgba(8,19,64,0.55)] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--tkd-muted)]">
              {en ? 'Filter by date' : 'Filter berdasarkan tanggal'}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={en ? 'Close filter' : 'Tutup filter'}
              className="grid h-7 w-7 place-items-center rounded-full text-[var(--tkd-muted)] transition-colors hover:bg-[var(--tkd-primary-tint)] hover:text-[var(--tkd-primary)]"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="label-tkd !mb-1 !text-xs">{en ? 'Year' : 'Tahun'}</span>
              <select
                value={active.tahun ?? ''}
                onChange={event => apply('tahun', event.target.value)}
                className="input-tkd !py-2 text-sm"
              >
                <option value="">{en ? 'All years' : 'Semua tahun'}</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label-tkd !mb-1 !text-xs">{en ? 'Month' : 'Bulan'}</span>
              <select
                value={active.bulan ?? ''}
                onChange={event => apply('bulan', event.target.value)}
                disabled={months.length === 0}
                className="input-tkd !py-2 text-sm disabled:opacity-50"
              >
                <option value="">{en ? 'All months' : 'Semua bulan'}</option>
                {months.map(month => (
                  <option key={month.value} value={month.value}>{month.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label-tkd !mb-1 !text-xs">{en ? 'Date' : 'Tanggal'}</span>
              <select
                value={active.tanggal ?? ''}
                onChange={event => apply('tanggal', event.target.value)}
                disabled={days.length === 0}
                className="input-tkd !py-2 text-sm disabled:opacity-50"
              >
                <option value="">{en ? 'All dates' : 'Semua tanggal'}</option>
                {days.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </label>
          </div>
          {hasActive && (
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={reset} className="btn-outline btn-sm !py-2 text-xs">
                {en ? 'Clear all filters' : 'Hapus semua filter'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
