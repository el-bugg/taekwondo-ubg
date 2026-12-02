import prisma from '@/lib/prisma'
import Image from 'next/image'
import { Camera, Images } from 'lucide-react'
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
        description="Momen-momen berharga dalam perjalanan Taekwondo UBG."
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
                  <div className="card-surface card-hover group overflow-hidden">
                    <div className="grid h-52 grid-cols-2 gap-0.5 overflow-hidden bg-[var(--tkd-primary)]">
                      {album.items.length ? (
                        album.items.map((item, itemIndex) => (
                          <div key={item.id} className="relative min-h-0 overflow-hidden">
                            {item.fotoUrl ? (
                              <Image src={item.fotoUrl} alt={item.caption || album.nama} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                            ) : (
                              <span className="grid h-full w-full place-items-center text-2xl text-[var(--tkd-gold-light)]"><Images className="h-6 w-6" /></span>
                            )}
                            {itemIndex === 0 && album.items.length > 2 && <span className="absolute inset-0 bg-[var(--tkd-primary)]/0 transition-colors group-hover:bg-[var(--tkd-primary)]/10" />}
                          </div>
                        ))
                      ) : (
                        <span className="col-span-2 grid place-items-center text-[var(--tkd-gold-light)]"><Images className="h-10 w-10" /></span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-[var(--tkd-ink)]">{album.nama}</h3>
                      {album.deskripsi && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--tkd-muted)]">{album.deskripsi}</p>}
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tkd-gold-ink)]"><Camera className="h-3.5 w-3.5" />{album._count.items} foto</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
