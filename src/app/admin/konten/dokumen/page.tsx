import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createDokumen, updateDokumen, deleteDokumen } from '@/app/actions/konten'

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
                        <label className="block text-sm font-medium text-gray-700 mb-1">URL File</label>
                        <input name="fileUrl" required placeholder="https://drive.google.com/..." className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div className="col-span-2">
                        <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900">Simpan Dokumen</button>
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
                                <div>
                                    <p className="font-medium">{d.judul}</p>
                                    <p className="text-sm text-gray-500">{d.kategori} •  <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Lihat File</a></p>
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
                                    <label className="block text-xs font-medium text-gray-700 mb-1">URL File</label>
                                    <input name="fileUrl" defaultValue={d.fileUrl} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div className="col-span-2 flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Simpan Perubahan</button>
                                    <form action={deleteDokumen.bind(null, d.id)}>
                                        <button type="submit" className="text-red-600 hover:text-red-800 text-sm font-medium px-2">Hapus</button>
                                    </form>
                                </div>
                            </form>
                        </details>
                    ))}
                </div>
            </div>
        </div>
    )
}
