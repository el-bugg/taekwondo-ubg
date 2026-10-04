import { PrismaClient } from '@prisma/client'
import Link from 'next/link'

const prisma = new PrismaClient()

export default async function Agenda() {
  const now = new Date()
  const [mendatang, selesai] = await Promise.all([
    prisma.event.findMany({ where: { tanggal: { gte: now } }, orderBy: { tanggal: 'asc' } }),
    prisma.event.findMany({ where: { tanggal: { lt: now } }, orderBy: { tanggal: 'desc' } }),
  ])

  const EventCard = ({ item, past = false }: { item: typeof mendatang[0], past?: boolean }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-start space-x-4 card-hover ${past ? 'opacity-70' : ''}`}>
      <div className={`flex-shrink-0 w-14 text-center text-white rounded-xl p-2 ${past ? 'bg-gray-500' : 'bg-[#8B0000]'}`}>
        <p className="text-2xl font-bold">{new Date(item.tanggal).getDate()}</p>
        <p className="text-xs">{new Date(item.tanggal).toLocaleString('id-ID', { month: 'short', year: '2-digit' })}</p>
      </div>
      <div className="flex-1">
        <div className="flex items-center space-x-2 flex-wrap">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${past ? 'bg-gray-100 text-gray-600' : 'bg-red-50 text-[#8B0000]'}`}>{item.kategori}</span>
          {past && <span className="text-xs text-gray-400">Selesai</span>}
        </div>
        <h3 className="font-bold text-gray-900 mt-1">{item.judul}</h3>
        <p className="text-sm text-gray-500">📍 {item.lokasi}</p>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">{item.deskripsi}</p>
      </div>
    </div>
  )

  return (
    <div>
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Agenda Kegiatan</h1>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">Event dan kegiatan UKM Taekwondo UBG — kejuaraan, ujian sabuk, dan pelatihan.</p>
        </div>
      </section>

      <section className="py-16 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {mendatang.length > 0 && (
          <>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-1.5 h-6 bg-[#8B0000] rounded-full mr-3 inline-block"></span>
              Agenda Mendatang
            </h2>
            <div className="space-y-4 mb-12">
              {mendatang.map((item) => <EventCard key={item.id} item={item} />)}
            </div>
          </>
        )}
        {selesai.length > 0 && (
          <>
            <h2 className="text-xl font-bold text-gray-700 mb-6 flex items-center">
              <span className="w-1.5 h-6 bg-gray-400 rounded-full mr-3 inline-block"></span>
              Kegiatan Sebelumnya
            </h2>
            <div className="space-y-4">
              {selesai.map((item) => <EventCard key={item.id} item={item} past />)}
            </div>
          </>
        )}
        {mendatang.length === 0 && selesai.length === 0 && (
          <div className="text-center py-20 text-gray-500">Belum ada agenda kegiatan.</div>
        )}
      </section>
    </div>
  )
}
