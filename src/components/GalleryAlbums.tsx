'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { CalendarDays, ChevronLeft, ChevronRight, Download, Expand, Play, X } from 'lucide-react'

export type GallerySlide = {
  id: string
  fotoUrl: string | null
  videoUrl: string | null
  caption?: string | null
  ratio: string
  width: number | null
  height: number | null
}

export type GalleryAlbum = {
  id: string
  caption: string | null
  tanggal: string
  dateLabel?: string | null
  ratio: string
  items: GallerySlide[]
}

const RATIO_VALUES: Record<string, number> = {
  '1:1': 1,
  '4:3': 4 / 3,
  '3:4': 3 / 4,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
}

function aspectOf(album: GalleryAlbum, slide: GallerySlide) {
  if (slide.width && slide.height) return slide.width / slide.height
  if (RATIO_VALUES[slide.ratio]) return RATIO_VALUES[slide.ratio]
  if (slide.videoUrl) return 16 / 9
  const firstPhoto = album.items.find(item => item.width && item.height)
  if (firstPhoto?.width && firstPhoto.height) return firstPhoto.width / firstPhoto.height
  if (RATIO_VALUES[album.ratio]) return RATIO_VALUES[album.ratio]
  return 4 / 3
}

function downloadHref(url: string, caption?: string | null) {
  const ext = url.includes('.') ? url.slice(url.lastIndexOf('.') + 1) : 'jpg'
  const base = (caption || 'galeri-taekwondo-ubg').replace(/[^\w\-. ]+/g, '_').slice(0, 80)
  const name = /\.(jpg|jpeg|png|webp|mp4|webm|ogg)$/i.test(base) ? base : `${base}.${ext}`
  return `${url}?download=1&name=${encodeURIComponent(name)}`
}

function dateText(album: GalleryAlbum, en: boolean) {
  if (album.dateLabel) return album.dateLabel
  return new Date(album.tanggal).toLocaleDateString(en ? 'en-GB' : 'id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export default function GalleryAlbumCard({ album, lang = 'id' }: { album: GalleryAlbum; lang?: 'id' | 'en' }) {
  const en = lang === 'en'
  const items = album.items
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const caption = album.caption?.trim() || (en ? 'Taekwondo UBG gallery' : 'Galeri Taekwondo UBG')
  const date = dateText(album, en)
  const hasVideo = items.some(item => item.videoUrl)
  const countLabel = hasVideo
    ? en
      ? `${items.length} photos & videos`
      : `${items.length} foto & video`
    : en
      ? `${items.length} photos`
      : `${items.length} foto`

  if (items.length === 0) return null

  return (
    <article className="card-surface overflow-hidden !rounded-[1.5rem] p-3 sm:p-5 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 pb-4 sm:pb-5">
        <div className="min-w-0">
          <p className="eyebrow">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            {date}
          </p>
          <h2 className="mt-1.5 text-[clamp(1.3rem,2.2vw,1.75rem)] font-semibold leading-tight text-[var(--tkd-ink)]">
            {caption}
          </h2>
        </div>
        <span className="chip chip-maroon shrink-0">{countLabel}</span>
      </header>

      <div className="gallery-frame">
        <div className="gallery-mosaic">
          {items.map((item, index) => {
            const aspect = aspectOf(album, item)
            const isVideoOnly = Boolean(item.videoUrl) && !item.fotoUrl
            const slideCaption = item.caption?.trim()
            const alt = slideCaption
              ? `${slideCaption} — ${caption} (${en ? 'photo' : 'foto'} ${index + 1})`
              : `${caption} — ${en ? 'photo' : 'foto'} ${index + 1}`
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setOpenIndex(index)}
                className="gallery-tile group"
                style={{ '--a': aspect, aspectRatio: aspect } as CSSProperties}
                aria-label={
                  en
                    ? `Open photo ${index + 1} of ${items.length} from ${caption}${slideCaption ? `: ${slideCaption}` : ''}`
                    : `Buka foto ${index + 1} dari ${items.length} pada ${caption}${slideCaption ? `: ${slideCaption}` : ''}`
                }
              >
                {isVideoOnly ? (
                  <video
                    src={item.videoUrl ?? undefined}
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : item.fotoUrl ? (
                  <Image
                    src={item.fotoUrl}
                    alt={alt}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 25vw"
                    className="object-cover"
                    unoptimized
                  />
                ) : null}
                {hasVideo && (
                  <span
                    className="pointer-events-none absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#070D24]/60 text-white backdrop-blur-sm"
                    aria-hidden
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </span>
                )}
                {slideCaption && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 block bg-gradient-to-t from-[#070D24]/90 via-[#070D24]/50 to-transparent px-2.5 pb-2 pt-8 text-left">
                    <span className="line-clamp-2 text-[0.7rem] font-medium leading-snug text-white drop-shadow-sm">
                      {slideCaption}
                    </span>
                  </span>
                )}
                <span
                  className="pointer-events-none absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-[#070D24]/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden
                >
                  <Expand className="h-4 w-4" />
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {openIndex !== null && (
        <Lightbox
          album={album}
          caption={caption}
          date={date}
          en={en}
          index={Math.min(openIndex, items.length - 1)}
          onIndex={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </article>
  )
}

function Lightbox({
  album,
  caption,
  date,
  en,
  index,
  onIndex,
  onClose,
}: {
  album: GalleryAlbum
  caption: string
  date: string
  en: boolean
  index: number
  onIndex: (index: number) => void
  onClose: () => void
}) {
  const items = album.items
  const total = items.length
  const active = items[index]
  const activeCaption = active.caption?.trim()
  const activeUrl = active.videoUrl || active.fotoUrl
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])
  const touchX = useRef<number | null>(null)

  const step = (delta: number) => {
    if (total < 2) return
    onIndex((index + delta + total) % total)
  }

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key === 'ArrowLeft') {
        step(-1)
        return
      }
      if (event.key === 'ArrowRight') {
        step(1)
        return
      }
      if (event.key === 'Tab') {
        const root = dialogRef.current
        if (!root) return
        const focusable = Array.from(
          root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])')
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  useEffect(() => {
    const node = thumbRefs.current[index]
    if (!node) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest', inline: 'center' })
  }, [index])

  const label = `${caption} — ${index + 1} / ${total}`

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[100] flex flex-col bg-[#070D24]/95 text-white"
    >
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3 sm:px-6 sm:pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold sm:text-base">{caption}</p>
          <p className="truncate text-xs text-white/60">{date}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tabular-nums text-white/85">
            {index + 1} / {total}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={en ? 'Close photo viewer' : 'Tutup penampil foto'}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      <div
        className="relative min-h-0 flex-1"
        onTouchStart={event => {
          touchX.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={event => {
          if (touchX.current === null) return
          const delta = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
          touchX.current = null
          if (Math.abs(delta) > 48) step(delta < 0 ? 1 : -1)
        }}
      >
        <div
          className="flex h-full w-full items-center justify-center px-3 py-2 sm:px-16"
          onClick={event => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          {active.videoUrl ? (
            <video
              key={active.id}
              src={active.videoUrl}
              controls
              autoPlay
              playsInline
              className="max-h-full max-w-full rounded-xl bg-black shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]"
            />
          ) : active.fotoUrl ? (
            <Image
              key={active.id}
              src={active.fotoUrl}
              alt={activeCaption ? `${activeCaption} — ${caption}` : `${caption} — ${en ? 'photo' : 'foto'} ${index + 1}`}
              width={active.width || 1600}
              height={active.height || 1200}
              unoptimized
              draggable={false}
              className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]"
            />
          ) : null}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={en ? 'Previous photo' : 'Foto sebelumnya'}
              className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/25 sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={en ? 'Next photo' : 'Foto berikutnya'}
              className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/25 sm:right-5"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      <div className="border-t border-white/10 bg-[#070D24]/80 px-3 py-3 sm:px-6">
        <div className="mb-3 px-1 text-center sm:text-left">
          {activeCaption ? (
            <>
              <p className="text-sm font-medium leading-snug text-white">{activeCaption}</p>
              <p className="mt-0.5 text-xs text-white/55">
                {caption} · {en ? 'Photo' : 'Foto'} {index + 1} / {total}
              </p>
            </>
          ) : (
            <p className="text-xs text-white/60">
              {caption} · {en ? 'Photo' : 'Foto'} {index + 1} / {total} · {en ? 'No description yet' : 'Belum ada deskripsi'}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 [scrollbar-width:none]">
            {items.map((item, thumbIndex) => {
              const isVideoOnly = Boolean(item.videoUrl) && !item.fotoUrl
              return (
                <button
                  key={item.id}
                  ref={node => {
                    thumbRefs.current[thumbIndex] = node
                  }}
                  type="button"
                  onClick={() => onIndex(thumbIndex)}
                  aria-label={en ? `Show photo ${thumbIndex + 1}` : `Tampilkan foto ${thumbIndex + 1}`}
                  aria-current={thumbIndex === index}
                  className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-14 sm:w-14 ${
                    thumbIndex === index
                      ? 'border-[var(--tkd-gold)] opacity-100'
                      : 'border-white/15 opacity-55 hover:opacity-90'
                  }`}
                >
                  {isVideoOnly ? (
                    <video src={item.videoUrl ?? undefined} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
                  ) : item.fotoUrl ? (
                    <Image src={item.fotoUrl} alt="" fill sizes="56px" className="object-cover" unoptimized />
                  ) : null}
                </button>
              )
            })}
          </div>
          {activeUrl && (
            <a
              href={downloadHref(activeUrl, activeCaption || caption)}
              download
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              aria-label={en ? 'Download this photo' : 'Unduh foto ini'}
            >
              <Download className="h-4 w-4" aria-hidden />
              <span>{en ? 'Download' : 'Unduh'}</span>
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
