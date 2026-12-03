import prisma from '@/lib/prisma'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Camera, Images, Video } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

export default async function Galeri() {
  const albums = await prisma.galleryAlbum.findMany({
    include: { items: { take: 4 }, _count: { select: { items: true } } },
  })

  return (
    <div>
      <PageHero
        label="Galeri"
        title="Galeri Kegiatan"
        description="Momen-momen berharga dalam perjalanan Taekwondo UBG. Foto dan video dapat diunduh untuk dokumentasi pribadi."
      />

      <section className="section-shell">
        <div className="container-tkd">
          {albums.length === 0 ? (
            <div className="card-surface py-20 text-center text-[var(--tkd-muted)]">
              <Camera className="mx-auto mb-4 h-10 w-10 text-[var(--tkd-gold)]" />
              <p>Belum ada album galeri.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {albums.map((album, index) => (
                <Reveal key={album.id} delay={index * 70}>
                  <Link href={`/galeri/${album.id}`} className="card-surface card-hover group block overflow-hidden">
                    <div className="relative grid h-52 grid-cols-2 gap-0.5 overflow-hidden bg-[var(--tkd-primary)]">
                      {album.items.length ? (
                        album.items.map(item => (
                          <div key={item.id} className="relative min-h-0 overflow-hidden">
                            {item.fotoUrl ? (
                              <Image src={item.fotoUrl} alt={item.caption || album.nama} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                            ) : item.videoUrl ? (
                              <span className="grid h-full w-full place-items-center bg-[var(--tkd-primary-dark)] text-[var(--tkd-gold-light)]"><Video className="h-7 w-7" /></span>
                            ) : (
                              <span className="grid h-full w-full place-items-center text-2xl text-[var(--tkd-gold-light)]"><Images className="h-6 w-6" /></span>
                            )}
                          </div>
                        ))
                      ) : (
                        <span className="col-span-2 grid place-items-center text-[var(--tkd-gold-light)]"><Images className="h-10 w-10" /></span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-[var(--tkd-ink)]">{album.nama}</h3>
                      {album.deskripsi && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--tkd-muted)]">{album.deskripsi}</p>}
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tkd-gold-ink)]"><Camera className="h-3.5 w-3.5" />{album._count.items} media</p>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tkd-primary)]">Buka album <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
