import { PrismaClient } from "@prisma/client"
import { createAgenda, deleteAgenda } from "@/app/actions/konten"

const prisma = new PrismaClient()

export default async function KelolaAgenda() {
  const agenda = await prisma.event.findMany({ orderBy: { tanggal: 'desc' } })

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Kelola Agenda</h1></div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Agenda</h2>
        <form action={createAgenda} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
              <input required name="judul" type="text" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <select name="kategori" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none">
                <option>Kejuaraan</option>
                <option>Ujian</option>
                <option>Latihan</option>
                <option>Lainnya</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
              <input required name="tanggal" type="datetime-local" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi</label>
              <input required name="lokasi" type="text" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea required name="deskripsi" rows={3} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none"></textarea>
          </div>
          <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900 transition-colors">Simpan</button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100"><h2 className="font-bold text-gray-900">Daftar Agenda</h2></div>
        <div className="divide-y divide-gray-50">
          {agenda.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Belum ada agenda.</div>
          ) : agenda.map((item) => (
            <div key={item.id} className="p-5 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 text-sm">{item.judul}</p>
                <p className="text-xs text-gray-400 mt-1">{item.tanggal.toLocaleDateString('id-ID')} • {item.lokasi}</p>
                <span className="text-xs text-[#8B0000] bg-red-50 px-2 py-0.5 rounded-full">{item.kategori}</span>
              </div>
              <form action={deleteAgenda.bind(null, item.id)}>
                <button type="submit" className="text-xs text-red-600 hover:text-red-800 font-medium">Hapus</button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
