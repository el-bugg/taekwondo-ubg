import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createMateri, updateMateri, deleteMateri } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaMateri() {
    await requireRole('ADMIN', 'PELATIH')
    const materi = await prisma.material.findMany({ orderBy: { judul: 'asc' } })

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Materi Latihan</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 className="font-bold text-gray-900 mb-4">Tambah Materi</h2>
                <form action={createMateri} className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
                        <input name="judul" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                        <input name="kategori" required placeholder="Tendangan, Pukulan, dll" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tingkat Sabuk</label>
                        <input name="tingkatSabuk" required placeholder="Putih, Kuning, Hijau..." className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tipe</label>
                        <select name="tipe" className="w-full rounded-lg border border-gray-300 p-3 text-sm">
                            <option value="PDF">PDF</option>
                            <option value="VIDEO">VIDEO</option>
                            <option value="LINK">LINK</option>
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                        <input name="url" required placeholder="https://..." className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div className="col-span-2">
                        <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900">Simpan Materi</button>
                    </div>
                </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                    <h2 className="font-bold text-gray-900">Daftar Materi ({materi.length})</h2>
                </div>
                <div className="divide-y divide-gray-50">
                    {materi.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">Belum ada materi.</div>
                    ) : materi.map(m => (
                        <details key={m.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{m.judul}</p>
                                    <p className="text-sm text-gray-500">{m.kategori} • {m.tingkatSabuk} • {m.tipe}</p>
                                </div>
                                <span className="text-xs text-blue-600 group-open:hidden">Edit</span>
                            </summary>
                            <form action={updateMateri.bind(null, m.id)} className="grid grid-cols-2 gap-3 mt-3 border-t pt-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Judul</label>
                                    <input name="judul" defaultValue={m.judul} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
                                    <input name="kategori" defaultValue={m.kategori} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Tingkat Sabuk</label>
                                    <input name="tingkatSabuk" defaultValue={m.tingkatSabuk} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Tipe</label>
                                    <select name="tipe" defaultValue={m.tipe} className="w-full rounded border border-gray-300 p-2 text-sm">
                                        <option value="PDF">PDF</option>
                                        <option value="VIDEO">VIDEO</option>
                                        <option value="LINK">LINK</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">URL</label>
                                    <input name="url" defaultValue={m.url} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div className="col-span-2 flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Simpan Perubahan</button>
                                    <ConfirmButton
                                        action={async () => {
                                            'use server'
                                            await deleteMateri(m.id)
                                            return { success: true }
                                        }}
                                        prompt="Hapus materi ini?"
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
