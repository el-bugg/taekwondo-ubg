import { PrismaClient } from '@prisma/client'
import Link from 'next/link'

const prisma = new PrismaClient()

export default async function Berita() {
  const berita = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { tanggalTerbit: 'desc' }
  })

  return (
    <div>
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Berita & Artikel</h1>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">Informasi terbaru seputar kegiatan dan prestasi UKM Taekwondo UBG.</p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {berita.length === 0 ? (
          <div className="text-center py-20 text-gray-500">Belum ada berita yang dipublikasikan.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {berita.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-hover flex flex-col">
                <div className="h-44 bg-gradient-to-br from-[#8B0000] to-red-900 flex items-center justify-center">
                  <span className="text-6xl">📰</span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#8B0000] bg-red-50 px-2 py-0.5 rounded-full">{item.kategori}</span>
                    <span className="text-xs text-gray-400">
                      {item.tanggalTerbit?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <h2 className="font-bold text-gray-900 text-lg leading-snug">{item.judul}</h2>
                  <p className="text-gray-500 text-sm mt-2 leading-relaxed flex-1">{item.isi.substring(0, 120)}...</p>
                  <Link href={`/berita/${item.slug}`} className="mt-4 inline-block text-sm text-[#8B0000] font-semibold hover:underline">
                    Baca selengkapnya →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
