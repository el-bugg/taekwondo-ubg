import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createDokumen, updateDokumen, deleteDokumen } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaDokumen() {
  await requireRole('ADMIN')
  const dokumen = await prisma.document.findMany({ orderBy: { judul: 'asc' } })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Dokumen</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Dokumen</h2>
        <form action={createDokumen} className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
            <input name="judul" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
            <input name="kategori" required placeholder="AD/ART, SOP, dll" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan untuk pengurus berikutnya</label>
            <textarea name="keterangan" rows={2} placeholder="Contoh: perbarui tahun/periode, nama pejabat, tujuan surat, alamat penerima, dan tanggal sebelum digunakan." className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF/DOCX/XLSX, maks 5MB)</label>
            <input
              type="file"
              name="file"
              required
              accept=".pdf,.docx,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="block text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[var(--tkd-primary)] hover:file:bg-red-100 w-full"
            />
          </div>
          <div className="col-span-2">
            <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)]">
              Simpan Dokumen
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Daftar Dokumen ({dokumen.length})</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {dokumen.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Belum ada dokumen.</div>
          ) : dokumen.map(d => (
            <details key={d.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📄</span>
                  <div>
                    <p className="font-medium">{d.judul}</p>
                    <p className="text-sm text-gray-500">
                      {d.kategori} •{' '}
                      <a
                        href={d.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        Unduh
                      </a>
                    </p>
                    {d.keterangan && <p className="text-xs text-gray-600 mt-1 max-w-2xl">Catatan: {d.keterangan}</p>}
                  </div>
                </div>
                <span className="text-xs text-blue-600 group-open:hidden">Edit</span>
              </summary>
              <form action={updateDokumen.bind(null, d.id)} className="grid grid-cols-2 gap-3 mt-3 border-t pt-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Judul</label>
                  <input name="judul" defaultValue={d.judul} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
                  <input name="kategori" defaultValue={d.kategori} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan untuk pengurus berikutnya</label>
                  <textarea name="keterangan" defaultValue={d.keterangan || ''} rows={2} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ganti File (kosongkan jika tidak berubah)</label>
                  <input
                    type="file"
                    name="file"
                    accept=".pdf,.docx,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    className="block text-xs text-gray-600 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:bg-red-50 file:text-[var(--tkd-primary)]"
                  />
                </div>
                <div className="col-span-2 flex gap-2">
                  <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">
                    Simpan Perubahan
                  </button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      await deleteDokumen(d.id)
                      return { success: true }
                    }}
                    prompt="Hapus dokumen ini?"
                    buttonClass="text-red-600 hover:text-red-800 text-sm font-medium px-2"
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
