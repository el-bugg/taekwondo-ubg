import prisma from '@/lib/prisma'
import Image from 'next/image'
import { Download, Images } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

const ratioMap: Record<string, string | undefined> = {
  '1:1': '1 / 1',
  '4:3': '4 / 3',
  '3:4': '3 / 4',
  '16:9': '16 / 9',
  '9:16': '9 / 16',
}

function downloadHref(url: string, caption?: string | null) {
  const ext = url.includes('.') ? url.slice(url.lastIndexOf('.') + 1) : 'jpg'
  const base = (caption || 'galeri-taekwondo-ubg').replace(/[^\w\-. ]+/g, '_').slice(0, 80)
  const name = /\.(jpg|jpeg|png|webp|mp4|webm|ogg)$/i.test(base) ? base : `${base}.${ext}`
  return `${url}?download=1&name=${encodeURIComponent(name)}`
}

export const metadata = {
  title: 'Galeri',
  description: 'Dokumentasi latihan, kejuaraan, dan kegiatan UKM Taekwondo Universitas Bumigora.',
}

export default async function Galeri() {
  const items = await prisma.galleryItem.findMany({
    orderBy: [{ urutan: 'asc' }, { createdAt: 'desc' }],
  })

  return (
    <div>
      <PageHero
        label="Galeri"
        title="Momen di Matras"
        description="Dokumentasi latihan, kejuaraan, dan kebersamaan anggota Taekwondo UBG."
      />

      <section className="section-shell">
        <div className="container-tkd">
          {items.length === 0 ? (
            <div className="card-surface flex flex-col items-center gap-3 py-16 text-center text-[var(--tkd-muted)]">
              <Images className="h-8 w-8 text-[var(--tkd-primary)]" />
              <p>Galeri belum memiliki foto atau video. Dokumentasi akan tampil di sini setelah diunggah pengurus.</p>
            </div>
          ) : (
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              {items.map((item, index) => {
                const ratio = ratioMap[item.ratio] || (item.width && item.height ? `${item.width} / ${item.height}` : undefined)
                return (
                  <Reveal key={item.id} delay={Math.min(index * 40, 240)}>
                    <figure className="group mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-[var(--tkd-line)] bg-white shadow-[0_18px_40px_-34px_rgba(8,19,64,0.55)] transition duration-500 ease-out hover:-translate-y-1 hover:border-[var(--tkd-primary-soft)] hover:shadow-[0_26px_50px_-34px_rgba(8,19,64,0.6)]">
                      {item.videoUrl ? (
                        <video
                          src={item.videoUrl}
                          controls
                          preload="metadata"
                          className="w-full bg-black"
                        />
                      ) : item.fotoUrl ? (
                        <div className="relative w-full bg-[var(--tkd-primary-tint)]" style={ratio ? { aspectRatio: ratio } : undefined}>
                          <Image
                            src={item.fotoUrl}
                            alt={item.caption || 'Dokumentasi Taekwondo UBG'}
                            fill={!!ratio}
                            width={ratio ? undefined : 1200}
                            height={ratio ? undefined : 900}
                            className={ratio ? 'object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]' : 'h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]'}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            unoptimized
                          />
                        </div>
                      ) : null}

                      {(item.caption || item.fotoUrl) && (
                        <figcaption className="flex items-start justify-between gap-3 px-4 py-3">
                          <p className="line-clamp-2 text-sm leading-snug text-[var(--tkd-muted)]">
                            {item.caption || 'Dokumentasi Taekwondo UBG'}
                          </p>
                          {(item.fotoUrl || item.videoUrl) && (
                            <a
                              href={downloadHref((item.videoUrl || item.fotoUrl)!, item.caption)}
                              className="shrink-0 rounded-lg p-1.5 text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]"
                              aria-label="Unduh media"
                              title="Unduh media"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          )}
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
