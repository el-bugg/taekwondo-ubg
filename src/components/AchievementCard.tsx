'use client'

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { AtSign, Expand, ExternalLink, Medal, X } from 'lucide-react'
import ParallaxMedia from '@/components/ParallaxMedia'
import { prodiLabel } from '@/lib/taekwondo'

export type AchievementCardItem = {
  id: string
  judul: string
  kejuaraan: string
  kategori: string
  namaAtlet: string
  nim?: string | null
  jurusan?: string | null
  instagram?: string | null
  fotoUrl?: string | null
  deskripsi?: string | null
  beritaUrl?: string | null
}

const MEDAL_STYLES: Record<number, { id: string; en: string; badge: string }> = {
  1: {
    id: 'Juara 1',
    en: '1st Place',
    badge: 'border-[#E6C675] bg-[#FBF4DF] text-[#7A5A12]',
  },
  2: {
    id: 'Juara 2',
    en: '2nd Place',
    badge: 'border-[#C9D2E0] bg-[#F1F4F9] text-[#475569]',
  },
  3: {
    id: 'Juara 3',
    en: '3rd Place',
    badge: 'border-[#E0B79A] bg-[#F9EEE5] text-[#7A4727]',
  },
}

function rankOf(judul: string) {
  const match = judul.match(/^Juara\s*([123])\b/i)
  return match ? Number(match[1]) : 0
}

function initialsOf(nama: string) {
  const parts = nama.trim().split(/\s+/).slice(0, 2)
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || '?'
}

function instagramHandle(value?: string | null) {
  return value ? value.replace(/^@/, '') : ''
}

export default function AchievementCard({
  item,
  detail,
  kejuaraan,
  kategori,
  lang = 'id',
  showKejuaraan = false,
}: {
  item: AchievementCardItem
  detail: string
  kejuaraan: string
  kategori: string
  lang?: 'id' | 'en'
  showKejuaraan?: boolean
}) {
  const en = lang === 'en'
  const rank = rankOf(item.judul)
  const medal = MEDAL_STYLES[rank]
  const prodi = prodiLabel(item.jurusan, lang)
  const unavailable = en ? 'Not available' : 'Tidak tersedia'
  const ig = instagramHandle(item.instagram)
  const beritaHref = item.beritaUrl?.trim() ?? ''
  const beritaExternal = /^https?:\/\//i.test(beritaHref)

  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState(false)
  const triggerRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const photoRef = useRef<HTMLButtonElement>(null)
  const zoomCloseRef = useRef<HTMLButtonElement>(null)
  const titleId = `achievement-modal-title-${item.id}`
  const photoAlt = en ? `Photo of ${item.namaAtlet}` : `Foto ${item.namaAtlet}`

  function handleCardKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen(true)
    }
  }

  function closeModal() {
    setZoom(false)
    setOpen(false)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  function closeZoom() {
    setZoom(false)
    window.requestAnimationFrame(() => photoRef.current?.focus())
  }

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (zoom) closeZoom()
      else closeModal()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  useEffect(() => {
    if (open && zoom) zoomCloseRef.current?.focus()
  }, [open, zoom])

  return (
    <>
      <article
        ref={triggerRef}
        className="card-surface card-hover group flex h-full cursor-pointer flex-col overflow-hidden"
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={en ? `View details of ${item.namaAtlet}` : `Lihat detail ${item.namaAtlet}`}
        onClick={() => setOpen(true)}
        onKeyDown={handleCardKeyDown}
      >
        <div className="relative aspect-square w-full overflow-hidden bg-[var(--tkd-primary-tint)]">
          {item.fotoUrl ? (
            <>
              <ParallaxMedia className="absolute inset-0">
                <Image
                  src={item.fotoUrl}
                  alt={photoAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-[center_18%] transition-transform duration-700 group-hover:scale-[1.04]"
                  unoptimized
                />
              </ParallaxMedia>
              <span
                className="pointer-events-none absolute bottom-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full bg-[#070D24]/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              >
                <Expand className="h-4 w-4" />
              </span>
            </>
          ) : (
            <div className="relative flex h-full w-full items-center justify-center bg-[var(--tkd-primary)]">
              <Medal className="absolute -bottom-4 -right-3 h-24 w-24 text-white/[0.08]" aria-hidden="true" />
              <span className="relative grid h-20 w-20 place-items-center rounded-full border border-white/20 bg-white/10 font-heading text-2xl font-bold text-white">
                {initialsOf(item.namaAtlet)}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {medal && (
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wide ${medal.badge}`}>
                <Medal className="h-3 w-3" aria-hidden="true" />
                {en ? medal.en : medal.id}
              </span>
            )}
            <span className="inline-flex items-center rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-2.5 py-0.5 text-[0.66rem] font-medium text-[var(--tkd-muted)]">
              {kategori}
            </span>
          </div>
          <h4 className="mt-3 text-lg font-semibold leading-snug text-[var(--tkd-ink)] transition-colors duration-300 group-hover:text-[var(--tkd-primary)]">
            {item.namaAtlet}
          </h4>
          <p className="mt-1.5 text-sm font-medium leading-snug text-[var(--tkd-primary)]">
            {detail}
          </p>
          {showKejuaraan && kejuaraan && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--tkd-muted)]">{kejuaraan}</p>
          )}
          {(prodi || item.nim) && (
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
              {prodi}
              {prodi && item.nim && <span> · </span>}
              {item.nim && <span>{en ? 'Student ID' : 'NIM'} {item.nim}</span>}
            </p>
          )}
          {item.instagram && (
            <div className="mt-auto pt-4">
              <div className="border-t border-[var(--tkd-line)] pt-3">
                <a
                  href={`https://instagram.com/${item.instagram.replace(/^@/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tkd-primary)] transition-colors hover:text-[var(--tkd-gold-ink)]"
                  onClick={event => event.stopPropagation()}
                  onKeyDown={event => event.stopPropagation()}
                >
                  <AtSign className="h-3 w-3" aria-hidden="true" /> @{item.instagram.replace(/^@/, '')}
                </a>
              </div>
            </div>
          )}
        </div>
      </article>

      {open && typeof document !== 'undefined' && createPortal(
        <div
          className="org-modal achievement-modal"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div
            className="org-modal__dialog achievement-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <button
              ref={closeRef}
              type="button"
              className="org-modal__close"
              onClick={closeModal}
              aria-label={en ? 'Close achievement details' : 'Tutup detail prestasi'}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="org-modal__photo">
              <button
                ref={photoRef}
                type="button"
                className="org-modal__frame achievement-modal__frame"
                onClick={() => {
                  if (item.fotoUrl) setZoom(true)
                }}
                disabled={!item.fotoUrl}
                aria-label={item.fotoUrl ? (en ? `Enlarge photo of ${item.namaAtlet}` : `Perbesar foto ${item.namaAtlet}`) : undefined}
              >
                {item.fotoUrl ? (
                  <Image
                    src={item.fotoUrl}
                    alt={photoAlt}
                    width={480}
                    height={480}
                    className="h-full w-full object-cover object-[center_18%]"
                    unoptimized
                  />
                ) : (
                  <span>{initialsOf(item.namaAtlet)}</span>
                )}
              </button>
              {item.fotoUrl ? (
                <p className="org-modal__nophoto">{en ? 'Click the photo to enlarge' : 'Klik foto untuk memperbesar'}</p>
              ) : (
                <p className="org-modal__nophoto">{en ? 'Photo not available yet' : 'Foto belum tersedia'}</p>
              )}
            </div>

            <div className="org-modal__body">
              <p className="org-modal__eyebrow">{en ? 'Achievement' : 'Prestasi'}</p>
              <h2 id={titleId} className="org-modal__name">{item.namaAtlet}</h2>
              <span className="org-modal__role">{detail}</span>

              <dl className="org-modal__facts">
                <div className="org-modal__fact">
                  <dt>{en ? 'Championship' : 'Kejuaraan'}</dt>
                  <dd className={kejuaraan ? '' : 'org-modal__missing'}>{kejuaraan || unavailable}</dd>
                </div>
                <div className="org-modal__fact">
                  <dt>{en ? 'Category' : 'Kategori'}</dt>
                  <dd className={kategori ? '' : 'org-modal__missing'}>{kategori || unavailable}</dd>
                </div>
                <div className="org-modal__fact">
                  <dt>{en ? 'Study program' : 'Program studi'}</dt>
                  <dd className={prodi ? '' : 'org-modal__missing'}>{prodi || unavailable}</dd>
                </div>
                <div className="org-modal__fact">
                  <dt>NIM</dt>
                  <dd className={item.nim ? '' : 'org-modal__missing'}>{item.nim || unavailable}</dd>
                </div>
                <div className="org-modal__fact">
                  <dt>Instagram</dt>
                  <dd>
                    {ig ? (
                      <a
                        href={`https://instagram.com/${ig}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="org-modal__ig"
                      >
                        <AtSign className="h-3.5 w-3.5 shrink-0" />
                        <span>@{ig}</span>
                      </a>
                    ) : (
                      <span className="org-modal__missing">{unavailable}</span>
                    )}
                  </dd>
                </div>
              </dl>

              {item.deskripsi && (
                <div className="achievement-modal__desc">
                  <p className="achievement-modal__desc-label">{en ? 'About this achievement' : 'Tentang prestasi ini'}</p>
                  <p className="achievement-modal__desc-text">{item.deskripsi}</p>
                </div>
              )}

              {beritaHref && (
                <a
                  href={beritaHref}
                  target={beritaExternal ? '_blank' : undefined}
                  rel={beritaExternal ? 'noopener noreferrer' : undefined}
                  className="btn-outline btn-sm achievement-modal__link"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {en ? 'Read related news' : 'Baca berita terkait'}
                </a>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {open && zoom && item.fotoUrl && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[120] flex flex-col bg-[#070D24]/95 text-white"
          role="dialog"
          aria-modal="true"
          aria-label={en ? `Photo of ${item.namaAtlet}` : `Foto ${item.namaAtlet}`}
        >
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3 sm:px-6 sm:pt-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold sm:text-base">{item.namaAtlet} — {detail}</p>
              <p className="truncate text-xs text-white/60">{kejuaraan}</p>
            </div>
            <button
              ref={zoomCloseRef}
              type="button"
              onClick={closeZoom}
              aria-label={en ? 'Close photo' : 'Tutup foto'}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center px-3 py-2 sm:px-10"
            onClick={event => {
              if (event.target === event.currentTarget) closeZoom()
            }}
          >
            <Image
              src={item.fotoUrl}
              alt={photoAlt}
              width={1600}
              height={1600}
              unoptimized
              draggable={false}
              className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]"
            />
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
