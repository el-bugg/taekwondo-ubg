import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export default async function PesanMasuk() {
  const pesan = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
        <p className="text-gray-500 mt-1">Pesan dari formulir kontak di halaman publik.</p>
      </div>

      <div className="space-y-4">
        {pesan.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">Belum ada pesan masuk.</div>
        ) : (
          pesan.map((p) => (
            <div key={p.id} className={`bg-white rounded-xl shadow-sm border p-5 ${!p.sudahDibaca ? 'border-l-4 border-l-[#8B0000]' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="font-semibold text-gray-900">{p.nama}</p>
                    {!p.sudahDibaca && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Baru</span>}
                  </div>
                  <p className="text-sm text-gray-400">{p.email}</p>
                  <p className="text-xs text-gray-300 mt-0.5">{p.createdAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
              <p className="mt-3 text-gray-600 text-sm leading-relaxed bg-gray-50 rounded-lg p-3">{p.pesan}</p>
              <a href={`mailto:${p.email}`} className="mt-3 inline-block text-xs text-[#8B0000] hover:underline font-medium">Balas via Email →</a>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
