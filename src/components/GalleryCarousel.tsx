'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { CalendarDays, ChevronLeft, ChevronRight, Download } from 'lucide-react'

export type GallerySlide = {
  id: string
  fotoUrl: string | null
  videoUrl: string | null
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

const ratioMap: Record<string, string | undefined> = {
  '1:1': '1 / 1',
  '4:3': '4 / 3',
  '3:4': '3 / 4',
  '16:9': '16 / 9',
  '9:16': '9 / 16',
}

function frameRatio(album: GalleryAlbum, slide: GallerySlide) {
  if (slide.width && slide.height) return `${slide.width} / ${slide.height}`
  if (ratioMap[slide.ratio]) return ratioMap[slide.ratio]
  if (slide.videoUrl) return '16 / 9'
  const firstPhoto = album.items.find(item => item.width && item.height)
  if (firstPhoto?.width && firstPhoto.height) return `${firstPhoto.width} / ${firstPhoto.height}`
  if (ratioMap[album.ratio]) return ratioMap[album.ratio]
  return '4 / 3'
}

function downloadHref(url: string, caption?: string | null) {
  const ext = url.includes('.') ? url.slice(url.lastIndexOf('.') + 1) : 'jpg'
  const base = (caption || 'galeri-taekwondo-ubg').replace(/[^\w\-. ]+/g, '_').slice(0, 80)
  const name = /\.(jpg|jpeg|png|webp|mp4|webm|ogg)$/i.test(base) ? base : `${base}.${ext}`
  return `${url}?download=1&name=${encodeURIComponent(name)}`
}

export default function GalleryCarousel({ album, lang = 'id' }: { album: GalleryAlbum; lang?: 'id' | 'en' }) {
  const en = lang === 'en'
  const [index, setIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const items = album.items
  const total = items.length
  const active = items[Math.min(index, total - 1)]
  const caption = album.caption?.trim() ?? ''

  if (!active) return null

  const go = (next: number) => setIndex((next + total) % total)
  const activeUrl = active.videoUrl || active.fotoUrl

  return (
    <figure
      className="group overflow-hidden rounded-2xl border border-[var(--tkd-line)] bg-white shadow-[0_18px_40px_-34px_rgba(8,19,64,0.55)] transition duration-500 ease-out hover:-translate-y-1 hover:border-[var(--tkd-primary-soft)] hover:shadow-[0_26px_50px_-34px_rgba(8,19,64,0.6)]"
      aria-roledescription="carousel"
      aria-label={caption || (en ? 'Taekwondo UBG documentation' : 'Dokumentasi Taekwondo UBG')}
    >
      <div
        className="relative w-full overflow-hidden bg-[var(--tkd-primary-tint)]"
        style={{ aspectRatio: frameRatio(album, active) }}
        onTouchStart={event => {
          touchStartX.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={event => {
          if (touchStartX.current === null || total < 2) return
          const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current
          touchStartX.current = null
          if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1))
        }}
      >
        {active.videoUrl ? (
          <video
            key={active.id}
            src={active.videoUrl}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full bg-black object-contain"
          />
        ) : active.fotoUrl ? (
          <Image
            key={active.id}
            src={active.fotoUrl}
            alt={caption || (en ? 'Taekwondo UBG documentation' : 'Dokumentasi Taekwondo UBG')}
            fill
            className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
          />
        ) : null}

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={en ? 'Previous slide' : 'Slide sebelumnya'}
              className="absolute left-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={en ? 'Next slide' : 'Slide berikutnya'}
              className="absolute right-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute right-3 top-3 z-10 rounded-full bg-black/55 px-2 py-1 text-[0.65rem] font-semibold text-white backdrop-blur-sm">
              {index + 1}/{total}
            </span>
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
              {items.map((item, slideIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(slideIndex)}
                  aria-label={`${en ? 'Show slide' : 'Tampilkan slide'} ${slideIndex + 1}`}
                  aria-current={slideIndex === index}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    slideIndex === index ? 'w-4 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <figcaption className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 pt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--tkd-gold-ink)]">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {album.dateLabel ||
              new Date(album.tanggal).toLocaleDateString(en ? 'en-GB' : 'id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
          </span>
          {activeUrl && (
            <a
              href={downloadHref(activeUrl, caption || null)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]"
              aria-label={en ? 'Download the currently displayed slide' : 'Unduh slide yang sedang tampil'}
              title={en ? 'Download the currently displayed slide' : 'Unduh slide yang sedang tampil'}
            >
              <Download className="h-3.5 w-3.5" aria-hidden />
              {en ? 'Download' : 'Unduh'}
            </a>
          )}
        </div>
        <p className="mt-2 text-sm leading-snug text-[var(--tkd-ink)]">
          {caption || (en ? 'Taekwondo UBG documentation' : 'Dokumentasi Taekwondo UBG')}
        </p>
      </figcaption>
    </figure>
  )
}
