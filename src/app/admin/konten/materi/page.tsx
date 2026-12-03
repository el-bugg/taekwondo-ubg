import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createMateri, updateMateri, deleteMateri } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaMateri() {
    await requireRole('ADMIN', 'PELATIH')
    const materi = await prisma.material.findMany({ orderBy: { judul: 'asc' } })

    return (
        <div>
            <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-6">Kelola Materi Latihan</h1>

            <div className="card-surface p-6 mb-6">
                <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Materi</h2>
                <form action={createMateri} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="label-tkd">Judul</label>
                        <input name="judul" required className="input-tkd" />
                    </div>
                    <div>
                        <label className="label-tkd">Kategori</label>
                        <input name="kategori" required placeholder="Tendangan, Pukulan, dll" className="input-tkd" />
                    </div>
                    <div>
                        <label className="label-tkd">Tingkat Sabuk</label>
                        <input name="tingkatSabuk" required placeholder="Putih, Kuning, Hijau..." className="input-tkd" />
                    </div>
                    <div>
                        <label className="label-tkd">Tipe</label>
                        <select name="tipe" className="input-tkd">
                            <option value="PDF">PDF</option>
                            <option value="VIDEO">VIDEO</option>
                            <option value="LINK">LINK</option>
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className="label-tkd">URL</label>
                        <input name="url" required placeholder="https://..." className="input-tkd" />
                    </div>
                    <div className="col-span-2">
                        <button type="submit" className="btn-primary btn-sm">Simpan Materi</button>
                    </div>
                </form>
            </div>

            <div className="card-surface overflow-hidden">
                <div className="p-5 border-b border-[var(--tkd-line)]">
                    <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Materi ({materi.length})</h2>
                </div>
                <div className="divide-y divide-[var(--tkd-line)]">
                    {materi.length === 0 ? (
                        <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada materi.</div>
                    ) : materi.map(m => (
                        <details key={m.id} className="p-5 group">
                            <summary className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium">{m.judul}</p>
                                    <p className="text-sm text-[var(--tkd-muted)]">{m.kategori} • {m.tingkatSabuk} • {m.tipe}</p>
                                </div>
                                <span className="text-xs text-[var(--tkd-primary)] group-open:hidden">Edit</span>
                            </summary>
                            <form action={updateMateri.bind(null, m.id)} className="grid grid-cols-1 gap-3 sm:grid-cols-2 mt-3 border-t pt-3">
                                <div>
                                    <label className="label-tkd !text-xs">Judul</label>
                                    <input name="judul" defaultValue={m.judul} className="input-tkd" />
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Kategori</label>
                                    <input name="kategori" defaultValue={m.kategori} className="input-tkd" />
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Tingkat Sabuk</label>
                                    <input name="tingkatSabuk" defaultValue={m.tingkatSabuk} className="input-tkd" />
                                </div>
                                <div>
                                    <label className="label-tkd !text-xs">Tipe</label>
                                    <select name="tipe" defaultValue={m.tipe} className="input-tkd">
                                        <option value="PDF">PDF</option>
                                        <option value="VIDEO">VIDEO</option>
                                        <option value="LINK">LINK</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="label-tkd !text-xs">URL</label>
                                    <input name="url" defaultValue={m.url} className="input-tkd" />
                                </div>
                                <div className="col-span-2 flex gap-2">
                                    <button type="submit" className="btn-primary btn-sm">Simpan Perubahan</button>
                                    <ConfirmButton
                                        action={async () => {
                                            'use server'
                                            await deleteMateri(m.id)
                                            return { success: true }
                                        }}
                                        prompt="Hapus materi ini?"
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
