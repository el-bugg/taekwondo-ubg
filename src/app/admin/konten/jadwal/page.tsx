import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createJadwal, updateJadwal, deleteJadwal } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaJadwal() {
    await requireRole('ADMIN')
    const jadwal = await prisma.trainingSchedule.findMany({ orderBy: { hari: 'asc' } })
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Jadwal Latihan</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 className="font-bold text-gray-900 mb-4">Tambah Jadwal</h2>
                <form action={createJadwal} className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hari</label>
                        <select name="hari" required className="w-full rounded-lg border border-gray-300 p-3 text-sm">
                            {days.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi</label>
                        <input name="lokasi" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Jam Mulai</label>
                        <input name="jamMulai" required type="time" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Jam Selesai</label>
                        <input name="jamSelesai" required type="time" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                        <input name="keterangan" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
                    </div>
                    <div className="col-span-2">
                        <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900">Simpan Jadwal</button>
                    </div>
                </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                    <h2 className="font-bold text-gray-900">Daftar Jadwal ({jadwal.length})</h2>
                </div>
                <div className="divide-y divide-gray-50">
                    {jadwal.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">Belum ada jadwal. Tambahkan di atas.</div>
                    ) : jadwal.map(j => (
                        <details key={j.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{j.hari} — {j.jamMulai}–{j.jamSelesai}</p>
                                    <p className="text-sm text-gray-500">{j.lokasi} {j.keterangan ? `• ${j.keterangan}` : ''}</p>
                                </div>
                                <span className="text-xs text-blue-600 group-open:hidden">Edit</span>
                            </summary>
                            <form action={updateJadwal.bind(null, j.id)} className="grid grid-cols-2 gap-3 mt-3 border-t pt-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Hari</label>
                                    <select name="hari" defaultValue={j.hari} className="w-full rounded border border-gray-300 p-2 text-sm">
                                        {days.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Lokasi</label>
                                    <input name="lokasi" defaultValue={j.lokasi} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Jam Mulai</label>
                                    <input name="jamMulai" type="time" defaultValue={j.jamMulai} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Jam Selesai</label>
                                    <input name="jamSelesai" type="time" defaultValue={j.jamSelesai} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
                                    <input name="keterangan" defaultValue={j.keterangan || ''} className="w-full rounded border border-gray-300 p-2 text-sm" />
                                </div>
                                <div className="col-span-2 flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Simpan Perubahan</button>
                                    <ConfirmButton
                                        action={async () => {
                                            'use server'
                                            await deleteJadwal(j.id)
                                            return { success: true }
                                        }}
                                        prompt="Hapus jadwal ini?"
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
