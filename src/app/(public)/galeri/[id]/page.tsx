import prisma from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, Camera, Download, ExternalLink, ImageOff } from 'lucide-react'
import GalleryDownloadAll from '@/components/GalleryDownloadAll'
import { mediaDownloadHref } from '@/lib/gallery'

export default async function AlbumDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const album = await prisma.galleryAlbum.findUnique({
    where: { id },
    include: { items: true },
  })
  if (!album) notFound()

  const media = album.items.filter(item => item.fotoUrl || item.videoUrl)
  const downloads = media.map(item => mediaDownloadHref((item.fotoUrl || item.videoUrl) as string, item.caption))

  return (
    <div>
      <section className="hero-gradient hero-texture border-b border-[var(--tkd-primary-dark)] py-14 text-white sm:py-16">
        <div className="container-tkd max-w-4xl">
          <Link href="/galeri" className="inline-flex items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Galeri
          </Link>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow !text-[var(--tkd-gold-light)]">Album</p>
              <h1 className="mt-3 font-heading text-3xl leading-tight sm:text-4xl">{album.nama}</h1>
              {album.deskripsi && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">{album.deskripsi}</p>}
            </div>
            {media.length > 0 && <GalleryDownloadAll hrefs={downloads} />}
          </div>
        </div>
      </section>

      <section className="section-shell">
        <div className="container-tkd">
          {media.length === 0 ? (
            <div className="card-surface py-20 text-center text-[var(--tkd-muted)]">
              <ImageOff className="mx-auto mb-4 h-10 w-10 text-[var(--tkd-gold)]" />
              <p>Belum ada foto atau video di album ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {media.map(item => {
                const url = (item.fotoUrl || item.videoUrl) as string
                const href = mediaDownloadHref(url, item.caption)
                return (
                  <article key={item.id} className="card-surface overflow-hidden">
                    <div className="relative aspect-[4/3] bg-[var(--tkd-primary)]">
                      {item.fotoUrl ? (
                        <Image src={item.fotoUrl} alt={item.caption || album.nama} fill className="object-cover" unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                      ) : (
                        <video src={item.videoUrl as string} controls playsInline preload="metadata" className="h-full w-full object-contain" />
                      )}
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[0.62rem] font-semibold text-white">
                        <Camera className="h-3 w-3" /> {item.fotoUrl ? 'Foto' : 'Video'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 p-4">
                      <p className="min-w-0 flex-1 truncate text-sm text-[var(--tkd-muted)]">{item.caption || 'Tanpa keterangan'}</p>
                      <div className="flex items-center gap-2">
                        <a href={url} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm !px-3" aria-label="Buka media">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <a href={href} className="btn-primary btn-sm" download>
                          <Download className="h-4 w-4" /> Unduh
                        </a>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
