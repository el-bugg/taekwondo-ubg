import prisma from '@/lib/prisma'
import { createAgenda, updateAgenda, deleteAgenda } from "@/app/actions/konten"
import ConfirmButton from '@/components/ConfirmButton'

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
            <details key={item.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-gray-900 text-sm">{item.judul}</p>
                <p className="text-xs text-gray-400 mt-1">{item.tanggal.toLocaleDateString('id-ID')} • {item.lokasi}</p>
                <span className="text-xs text-[#8B0000] bg-red-50 px-2 py-0.5 rounded-full">{item.kategori}</span>
              </div>
              </summary>
              <form action={updateAgenda.bind(null, item.id)} className="mt-4 space-y-3 border-t pt-4">
                <div className="grid grid-cols-2 gap-3">
                  <input required name="judul" defaultValue={item.judul} className="w-full rounded border border-gray-300 p-2 text-sm" />
                  <select name="kategori" defaultValue={item.kategori} className="w-full rounded border border-gray-300 p-2 text-sm"><option>Kejuaraan</option><option>Ujian</option><option>Latihan</option><option>Lainnya</option></select>
                  <input required name="tanggal" type="datetime-local" defaultValue={new Date(item.tanggal.getTime() - item.tanggal.getTimezoneOffset() * 60000).toISOString().slice(0, 16)} className="w-full rounded border border-gray-300 p-2 text-sm" />
                  <input required name="lokasi" defaultValue={item.lokasi} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <textarea required name="deskripsi" defaultValue={item.deskripsi} rows={3} className="w-full rounded border border-gray-300 p-2 text-sm" />
                <div className="flex items-center justify-between"><button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded text-sm">Simpan perubahan</button><ConfirmButton
                action={async () => {
                  'use server'
                  await deleteAgenda(item.id)
                  return { success: true }
                }}
                prompt="Hapus agenda ini?"
              />
                </div>
              </form>
            </details>
          ))}
        </div>
      </div>
    </div>
  )
}
