import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createPengurus, updatePengurus, deletePengurus } from '@/app/actions/konten'
import Image from 'next/image'
import ConfirmButton from '@/components/ConfirmButton'
import OrgChart from '@/components/OrgChart'

const JABATAN_PRESETS = ['Ketua Umum', 'Sekretaris', 'Wakil Sekretaris', 'Bendahara', 'Wakil Bendahara', 'Pembina', 'Pelatih', 'Koordinator Bidang', 'Anggota Bidang']

export default async function KelolaPengurus() {
  await requireRole('ADMIN')
  const semua = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-2">Kelola Pengurus (Organigram)</h1>
      <p className="mb-6 text-sm text-[var(--tkd-muted)]">Pilih atasan agar bagan tersusun otomatis. Kartu Ketua, Sekretaris, Bendahara, dan Bidang tampil dengan warna berbeda di halaman Tentang.</p>

      <datalist id="jabatan-presets">
        {JABATAN_PRESETS.map(jabatan => <option key={jabatan} value={jabatan} />)}
      </datalist>

      {/* Form Tambah */}
      <div className="card-surface p-5 sm:p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Pengurus</h2>
        <form action={createPengurus} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Nama</label>
            <input name="nama" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Jabatan</label>
            <input name="jabatan" required list="jabatan-presets" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Periode</label>
            <input name="periode" required placeholder="2025/2026" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Urutan</label>
            <input name="urutan" type="number" defaultValue="0" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Atasan (parentId)</label>
            <select name="parentId" className="input-tkd">
              <option value="">— Tidak ada (root) —</option>
              {semua.map(p => (
                <option key={p.id} value={p.id}>{p.nama} – {p.jabatan}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-tkd">Foto (JPG/PNG/WEBP, maks 2MB)</label>
            <input
              type="file"
              name="foto"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="input-tkd !p-0 !border-0 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)] hover:file:bg-[var(--tkd-primary-tint)]/70"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">
              Simpan Pengurus
            </button>
          </div>
        </form>
      </div>

      {/* Preview Organigram */}
      {semua.length > 0 && (
        <div className="card-surface p-5 sm:p-6 mb-6">
          <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Preview Organigram</h2>
          <div className="overflow-x-auto">
            <OrgChart officers={semua} compact className="py-3" />
          </div>
          <p className="mt-3 text-xs text-[var(--tkd-muted)]">Tampilan ini sama dengan halaman Tentang. Di ponsel bagan otomatis menjadi susunan bertingkat.</p>
        </div>
      )}

      {/* Daftar Edit */}
      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-[var(--tkd-line)]">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Pengurus ({semua.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {semua.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada pengurus.</div>
          ) : semua.map(p => (
            <details key={p.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  {p.fotoUrl ? (
                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[var(--tkd-primary-tint)] shrink-0">
                      <Image src={p.fotoUrl} alt={p.nama} fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-[var(--tkd-primary-dark)] flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.nama.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{p.nama}</p>
                    <p className="text-sm text-[var(--tkd-muted)]">{p.jabatan} — {p.periode}</p>
                    {p.parentId && (
                      <p className="text-xs text-[var(--tkd-primary)]">Atasan: {semua.find(x => x.id === p.parentId)?.nama}</p>
                    )}
                  </div>
                </div>
                <span className="text-xs text-[var(--tkd-primary)] group-open:hidden">Edit</span>
              </summary>
              <form action={updatePengurus.bind(null, p.id)} className="grid grid-cols-1 gap-3 mt-3 border-t pt-3 sm:grid-cols-2">
                <div>
                  <label className="label-tkd !text-xs">Nama</label>
                  <input name="nama" defaultValue={p.nama} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Jabatan</label>
                  <input name="jabatan" defaultValue={p.jabatan} list="jabatan-presets" className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Periode</label>
                  <input name="periode" defaultValue={p.periode} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Urutan</label>
                  <input name="urutan" type="number" defaultValue={p.urutan} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Atasan</label>
                  <select name="parentId" defaultValue={p.parentId ?? ""} className="input-tkd">
                    <option value="">— Tidak ada (root) —</option>
                    {semua.filter(x => x.id !== p.id).map(x => (
                      <option key={x.id} value={x.id}>{x.nama} – {x.jabatan}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-tkd !text-xs">Ganti Foto (kosongkan jika tidak berubah)</label>
                  <input
                    type="file"
                    name="foto"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="block text-xs text-[var(--tkd-muted)] file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)]"
                  />
                </div>
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan Perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      await deletePengurus(p.id)
                      return { success: true }
                    }}
                    prompt="Hapus pengurus ini?"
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
