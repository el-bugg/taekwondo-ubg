import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function Prestasi() {
  const prestasi = await prisma.achievement.findMany({ orderBy: { tahun: 'desc' } })
  const tahunList = [...new Set(prestasi.map(p => p.tahun))].sort((a, b) => b - a)
  const kategoriList = [...new Set(prestasi.map(p => p.kategori))]

  return (
    <div>
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Prestasi UKM</h1>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">Merayakan pencapaian para atlet Taekwondo UBG dari berbagai kejuaraan.</p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {prestasi.length === 0 ? (
          <div className="text-center py-20 text-gray-500">Belum ada data prestasi.</div>
        ) : (
          <>
            {/* Group by year */}
            {tahunList.map(tahun => (
              <div key={tahun} className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="bg-[#8B0000] text-white px-4 py-1 rounded-full text-base font-semibold mr-3">{tahun}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {prestasi.filter(p => p.tahun === tahun).map(item => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 card-hover border-l-4 border-l-yellow-400">
                      <div className="flex items-start space-x-3">
                        <span className="text-2xl">🏆</span>
                        <div>
                          <h3 className="font-bold text-gray-900">{item.judul}</h3>
                          <p className="text-sm text-gray-600 mt-1">{item.kejuaraan}</p>
                          <p className="text-sm text-gray-500 mt-1">👤 {item.namaAtlet}</p>
                          <span className="mt-2 inline-block text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{item.kategori}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  )
}
