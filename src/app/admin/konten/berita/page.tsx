import prisma from '@/lib/prisma'
import { createBerita, updateBerita } from "@/app/actions/konten"
import { DeleteBeritaButton } from "@/components/DeleteBeritaButton"

export default async function KelolaBerita() {
  const berita = await prisma.news.findMany({ orderBy: { createdAt: 'desc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Berita</h1>
      </div>

      {/* Form Tambah */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Berita Baru</h2>
        <form action={createBerita} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
            <input required name="judul" type="text" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <input required name="kategori" type="text" placeholder="Pengumuman, Prestasi, dll" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select name="status" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Publikasikan</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Isi Berita</label>
            <textarea required name="isi" rows={5} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none"></textarea>
          </div>
          <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)] transition-colors">
            Simpan Berita
          </button>
        </form>
      </div>

      {/* Daftar Berita */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Daftar Berita ({berita.length})</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {berita.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Belum ada berita.</div>
          ) : (
            berita.map((item) => (
                <details key={item.id} className="p-5 group">
                  <summary className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{item.judul}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs text-gray-400">{item.kategori}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${item.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
                  </div>
                </div>
                <span className="text-xs text-blue-600">Edit rincian ↓</span>
                  </summary>
                  <form action={updateBerita.bind(null, item.id)} className="mt-4 space-y-3 border-t pt-4">
                    <input required name="judul" defaultValue={item.judul} className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required name="kategori" defaultValue={item.kategori} className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                      <select name="status" defaultValue={item.status} className="w-full rounded-lg border border-gray-300 p-3 text-sm"><option value="DRAFT">Draft</option><option value="PUBLISHED">Publikasikan</option></select>
                    </div>
                    <textarea required name="isi" defaultValue={item.isi} rows={5} className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    <div className="flex items-center gap-3"><button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Simpan perubahan</button><DeleteBeritaButton id={item.id} /></div>
                  </form>
                </details>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
