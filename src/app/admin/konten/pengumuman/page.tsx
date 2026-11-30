import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createPengumuman, updatePengumuman, deletePengumuman } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaPengumuman() {
    await requireRole('ADMIN')
    const pengumuman = await prisma.announcement.findMany({ orderBy: { tanggal: 'desc' } })

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Pengumuman</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 className="font-bold text-gray-900 mb-4">Tambah Pengumuman</h2>
                <form action={createPengumuman} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
                        <input name="judul" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Target</label>
                        <select name="targetPeran" className="w-full rounded-lg border border-gray-300 p-3 text-sm">
                            <option value="ALL">Semua</option>
                            <option value="ANGGOTA">Anggota</option>
                            <option value="PELATIH">Pelatih</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Isi</label>
                        <textarea name="isi" required rows={4} className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900">Simpan Pengumuman</button>
                </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                    <h2 className="font-bold text-gray-900">Daftar Pengumuman ({pengumuman.length})</h2>
                </div>
                <div className="divide-y divide-gray-50">
                    {pengumuman.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">Belum ada pengumuman.</div>
                    ) : pengumuman.map(p => (
                        <details key={p.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{p.judul}</p>
                                    <p className="text-sm text-gray-500">{p.targetPeran} • {new Date(p.tanggal).toLocaleDateString('id-ID')}</p>
                                </div>
                                <span className="text-xs text-blue-600 group-open:hidden">Edit</span>
                            </summary>
                            <form action={updatePengumuman.bind(null, p.id)} className="space-y-3 mt-3 border-t pt-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Judul</label>
                                    <input name="judul" defaultValue={p.judul} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Target</label>
                                    <select name="targetPeran" defaultValue={p.targetPeran} className="w-full rounded border border-gray-300 p-2 text-sm">
                                        <option value="ALL">Semua</option>
                                        <option value="ANGGOTA">Anggota</option>
                                        <option value="PELATIH">Pelatih</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Isi</label>
                                    <textarea name="isi" defaultValue={p.isi} rows={3} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Simpan Perubahan</button>
                                    <ConfirmButton
                                        action={async () => {
                                            'use server'
                                            await deletePengumuman(p.id)
                                            return { success: true }
                                        }}
                                        prompt="Hapus pengumuman ini?"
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
