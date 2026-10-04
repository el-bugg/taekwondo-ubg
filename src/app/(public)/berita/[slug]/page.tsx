import { PrismaClient } from '@prisma/client'
import Link from 'next/link'
import { notFound } from 'next/navigation'

const prisma = new PrismaClient()

export default async function BeritaDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const artikel = await prisma.news.findUnique({ where: { slug, status: 'PUBLISHED' } })
  if (!artikel) notFound()

  return (
    <div>
      <section className="hero-gradient text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/berita" className="text-red-300 hover:text-white text-sm mb-4 inline-block">← Kembali ke Berita</Link>
          <span className="text-xs font-medium text-red-300 bg-red-800/50 px-3 py-1 rounded-full">{artikel.kategori}</span>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-3 leading-tight">{artikel.judul}</h1>
          <p className="text-gray-300 mt-3 text-sm">
            {artikel.tanggalTerbit?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {artikel.isi}
          </div>
        </div>
      </section>
    </div>
  )
}
