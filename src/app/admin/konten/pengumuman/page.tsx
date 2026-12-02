import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createPengumuman, updatePengumuman, deletePengumuman } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaPengumuman() {
    await requireRole('ADMIN')
    const pengumuman = await prisma.announcement.findMany({ orderBy: { tanggal: 'desc' } })

    return (
        <div>
            <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-6">Kelola Pengumuman</h1>

            <div className="card-surface p-6 mb-6">
                <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Pengumuman</h2>
                <form action={createPengumuman} className="space-y-4">
                    <div>
                        <label className="label-tkd">Judul</label>
                        <input name="judul" required className="input-tkd" />
                    </div>
                    <div>
                        <label className="label-tkd">Target</label>
                        <select name="targetPeran" className="input-tkd">
                            <option value="ALL">Semua</option>
                            <option value="ANGGOTA">Anggota</option>
                            <option value="PELATIH">Pelatih</option>
                        </select>
                    </div>
                    <div>
                        <label className="label-tkd">Isi</label>
                        <textarea name="isi" required rows={4} className="input-tkd" />
                    </div>
                    <button type="submit" className="btn-primary btn-sm">Simpan Pengumuman</button>
                </form>
            </div>

            <div className="card-surface overflow-hidden">
                <div className="p-5 border-b border-[var(--tkd-line)]">
                    <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Pengumuman ({pengumuman.length})</h2>
                </div>
                <div className="divide-y divide-[var(--tkd-line)]">
                    {pengumuman.length === 0 ? (
                        <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada pengumuman.</div>
                    ) : pengumuman.map(p => (
                        <details key={p.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{p.judul}</p>
                                    <p className="text-sm text-[var(--tkd-muted)]">{p.targetPeran} • {new Date(p.tanggal).toLocaleDateString('id-ID')}</p>
                                </div>
                                <span className="text-xs text-[var(--tkd-primary)] group-open:hidden">Edit</span>
                            </summary>
                            <form action={updatePengumuman.bind(null, p.id)} className="space-y-3 mt-3 border-t pt-3">
                                <div>
                                    <label className="label-tkd !text-xs">Judul</label>
                                    <input name="judul" defaultValue={p.judul} className="input-tkd" />
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Target</label>
                                    <select name="targetPeran" defaultValue={p.targetPeran} className="input-tkd">
                                        <option value="ALL">Semua</option>
                                        <option value="ANGGOTA">Anggota</option>
                                        <option value="PELATIH">Pelatih</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Isi</label>
                                    <textarea name="isi" defaultValue={p.isi} rows={3} className="input-tkd" />
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" className="btn-primary btn-sm">Simpan Perubahan</button>
                                    <ConfirmButton
                                        action={async () => {
                                            'use server'
                                            await deletePengumuman(p.id)
                                            return { success: true }
                                        }}
                                        prompt="Hapus pengumuman ini?"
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
