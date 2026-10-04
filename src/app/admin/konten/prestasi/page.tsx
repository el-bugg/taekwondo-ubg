import { PrismaClient } from "@prisma/client"
import { createPrestasi, deletePrestasi } from "@/app/actions/konten"

const prisma = new PrismaClient()

export default async function KelolaPrestasi() {
  const prestasi = await prisma.achievement.findMany({ orderBy: { tahun: 'desc' } })

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Kelola Prestasi</h1></div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Prestasi</h2>
        <form action={createPrestasi} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Judul Prestasi</label>
              <input required name="judul" type="text" placeholder="Juara 1 Kyorugi Putra" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Kejuaraan</label>
              <input required name="kejuaraan" type="text" placeholder="Nama kejuaraan" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Nama Atlet</label>
              <input required name="namaAtlet" type="text" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <input required name="kategori" type="text" placeholder="Kyorugi / Poomsae" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
              <input required name="tahun" type="number" defaultValue={new Date().getFullYear()} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" /></div>
          </div>
          <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900 transition-colors">Simpan</button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100"><h2 className="font-bold text-gray-900">Daftar Prestasi</h2></div>
        <div className="divide-y divide-gray-50">
          {prestasi.length === 0 ? <div className="p-8 text-center text-gray-400">Belum ada prestasi.</div>
            : prestasi.map((item) => (
              <div key={item.id} className="p-5 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{item.judul}</p>
                  <p className="text-xs text-gray-400">{item.kejuaraan} • {item.namaAtlet} • {item.tahun}</p>
                </div>
                <form action={deletePrestasi.bind(null, item.id)}>
                  <button type="submit" className="text-xs text-red-600 hover:text-red-800">Hapus</button>
                </form>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
