import prisma from '@/lib/prisma'
import Image from 'next/image'



export default async function Galeri() {
  const albums = await prisma.galleryAlbum.findMany({
    include: { items: { take: 4 }, _count: { select: { items: true } } },
  })

  return (
    <div>
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Galeri Kegiatan</h1>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">Momen-momen berharga dalam perjalanan Taekwondo UBG.</p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {albums.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <span className="text-5xl block mb-4">📷</span>
            <p>Belum ada album galeri.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map((album) => (
              <div key={album.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-hover">
                <div className="h-48 bg-gradient-to-br from-gray-700 to-gray-900 grid grid-cols-2 gap-0.5 overflow-hidden">
                  {album.items.length ? album.items.map((item) => item.fotoUrl ? <div key={item.id} className="relative min-h-0"><Image src={item.fotoUrl} alt={item.caption || album.nama} fill className="object-cover" unoptimized /></div> : null) : <span className="col-span-2 flex items-center justify-center text-6xl">🖼️</span>}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900">{album.nama}</h3>
                  {album.deskripsi && <p className="text-sm text-gray-500 mt-1">{album.deskripsi}</p>}
                  <p className="text-xs text-gray-400 mt-2">{album._count.items} foto</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
