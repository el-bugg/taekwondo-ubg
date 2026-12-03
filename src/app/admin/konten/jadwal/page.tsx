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
            <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-6">Kelola Jadwal Latihan</h1>

            <div className="card-surface p-6 mb-6">
                <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Jadwal</h2>
                <form action={createJadwal} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="label-tkd">Hari</label>
                        <select name="hari" required className="input-tkd">
                            {days.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="label-tkd">Lokasi</label>
                        <input name="lokasi" required className="input-tkd" />
                    </div>
                    <div>
                        <label className="label-tkd">Jam Mulai</label>
                        <input name="jamMulai" required type="time" className="input-tkd" />
                    </div>
                    <div>
                        <label className="label-tkd">Jam Selesai</label>
                        <input name="jamSelesai" required type="time" className="input-tkd" />
                    </div>
                    <div className="col-span-2">
                        <label className="label-tkd">Keterangan</label>
                        <input name="keterangan" className="input-tkd" />
                    </div>
                    <div className="col-span-2">
                        <button type="submit" className="btn-primary btn-sm">Simpan Jadwal</button>
                    </div>
                </form>
            </div>

            <div className="card-surface overflow-hidden">
                <div className="p-5 border-b border-[var(--tkd-line)]">
                    <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Jadwal ({jadwal.length})</h2>
                </div>
                <div className="divide-y divide-[var(--tkd-line)]">
                    {jadwal.length === 0 ? (
                        <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada jadwal. Tambahkan di atas.</div>
                    ) : jadwal.map(j => (
                        <details key={j.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{j.hari} — {j.jamMulai}–{j.jamSelesai}</p>
                                    <p className="text-sm text-[var(--tkd-muted)]">{j.lokasi} {j.keterangan ? `• ${j.keterangan}` : ''}</p>
                                </div>
                                <span className="text-xs text-[var(--tkd-primary)] group-open:hidden">Edit</span>
                            </summary>
                            <form action={updateJadwal.bind(null, j.id)} className="grid grid-cols-1 gap-3 sm:grid-cols-2 mt-3 border-t pt-3">
                                <div>
                                    <label className="label-tkd !text-xs">Hari</label>
                                    <select name="hari" defaultValue={j.hari} className="input-tkd">
                                        {days.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Lokasi</label>
                                    <input name="lokasi" defaultValue={j.lokasi} className="input-tkd" />
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Jam Mulai</label>
                                    <input name="jamMulai" type="time" defaultValue={j.jamMulai} className="input-tkd" />
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Jam Selesai</label>
                                    <input name="jamSelesai" type="time" defaultValue={j.jamSelesai} className="input-tkd" />
                                </div>
                                <div className="col-span-2">
                                    <label className="label-tkd !text-xs">Keterangan</label>
                                    <input name="keterangan" defaultValue={j.keterangan || ''} className="input-tkd" />
                                </div>
                                <div className="col-span-2 flex gap-2">
                                    <button type="submit" className="btn-primary btn-sm">Simpan Perubahan</button>
                                    <ConfirmButton
                                        action={async () => {
                                            'use server'
                                            await deleteJadwal(j.id)
                                            return { success: true }
                                        }}
                                        prompt="Hapus jadwal ini?"
                                        buttonClass="text-[var(--tkd-primary)] hover:text-[var(--tkd-primary-dark)] text-sm font-medium px-2"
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
