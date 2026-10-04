import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createPengurus, updatePengurus, deletePengurus } from '@/app/actions/konten'

export default async function KelolaPengurus() {
    await requireRole('ADMIN')
    const pengurus = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Pengurus</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 className="font-bold text-gray-900 mb-4">Tambah Pengurus</h2>
                <form action={createPengurus} className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
                        <input name="nama" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
                        <input name="jabatan" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Periode</label>
                        <input name="periode" required placeholder="2025/2026" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Urutan</label>
                        <input name="urutan" type="number" defaultValue="0" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div className="col-span-2">
                        <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900">Simpan Pengurus</button>
                    </div>
                </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                    <h2 className="font-bold text-gray-900">Daftar Pengurus ({pengurus.length})</h2>
                </div>
                <div className="divide-y divide-gray-50">
                    {pengurus.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">Belum ada pengurus.</div>
                    ) : pengurus.map(p => (
                        <details key={p.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{p.nama}</p>
                                    <p className="text-sm text-gray-500">{p.jabatan} — {p.periode}</p>
                                </div>
                                <span className="text-xs text-blue-600 group-open:hidden">Edit</span>
                            </summary>
                            <form action={updatePengurus.bind(null, p.id)} className="grid grid-cols-2 gap-3 mt-3 border-t pt-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Nama</label>
                                    <input name="nama" defaultValue={p.nama} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Jabatan</label>
                                    <input name="jabatan" defaultValue={p.jabatan} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Periode</label>
                                    <input name="periode" defaultValue={p.periode} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Urutan</label>
                                    <input name="urutan" type="number" defaultValue={p.urutan} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div className="col-span-2 flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Simpan Perubahan</button>
                                    <form action={deletePengurus.bind(null, p.id)}>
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
