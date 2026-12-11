import prisma from '@/lib/prisma'
import Image from 'next/image'
import { saveOfficer, deleteOfficer } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import OrgChart from '@/components/OrgChart'

export const metadata = { title: 'Kelola Pengurus' }

const JABATAN_PRESETS = ['Ketua Umum', 'Sekretaris', 'Wakil Sekretaris', 'Bendahara', 'Wakil Bendahara', 'Pembina', 'Pelatih', 'Koordinator Bidang', 'Anggota Bidang']

export default async function KelolaPengurus({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const semua = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Pengurus</h1>
        <p className="mt-1 text-sm text-[var(--tkd-muted)]">Pilih atasan agar bagan tersusun otomatis di halaman Tentang.</p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {params.error === 'parent' ? 'Pengurus tidak dapat menjadi atasan dirinya sendiri.' : 'Nama, jabatan, dan periode wajib diisi.'}
        </div>
      )}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Data pengurus disimpan.</div>}

      <datalist id="jabatan-presets">
        {JABATAN_PRESETS.map(jabatan => <option key={jabatan} value={jabatan} />)}
      </datalist>

      <details className="card-surface mb-6" open={semua.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah pengurus</summary>
        <form action={saveOfficer} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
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
            <input name="urutan" type="number" defaultValue={0} className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Atasan</label>
            <select name="parentId" className="input-tkd">
              <option value="">— Tidak ada (tingkat atas) —</option>
              {semua.map(p => <option key={p.id} value={p.id}>{p.nama} – {p.jabatan}</option>)}
            </select>
          </div>
          <div>
            <label className="label-tkd">Foto (opsional)</label>
            <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan pengurus</button>
          </div>
        </form>
      </details>

      {semua.length > 0 && (
        <div className="card-surface mb-6 p-5 sm:p-6">
          <h2 className="mb-4 font-bold text-[var(--tkd-ink)]">Pratinjau organigram</h2>
          <div className="overflow-x-auto">
            <OrgChart officers={semua} compact className="py-3" />
          </div>
        </div>
      )}

      <div className="card-surface overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar pengurus ({semua.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {semua.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada pengurus.</div>
          ) : semua.map(p => (
            <details key={p.id} className="p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {p.fotoUrl ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--tkd-primary-tint)]">
                      <Image src={p.fotoUrl} alt={p.nama} fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--tkd-primary)] text-sm font-bold text-white">{p.nama.charAt(0)}</div>
                  )}
                  <div>
                    <p className="font-medium text-[var(--tkd-ink)]">{p.nama}</p>
                    <p className="text-sm text-[var(--tkd-muted)]">{p.jabatan} — {p.periode}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
              </summary>
              <form action={saveOfficer} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={p.id} />
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Nama</label>
                  <input name="nama" defaultValue={p.nama} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Jabatan</label>
                  <input name="jabatan" defaultValue={p.jabatan} list="jabatan-presets" required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Periode</label>
                  <input name="periode" defaultValue={p.periode} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Urutan</label>
                  <input name="urutan" type="number" defaultValue={p.urutan} className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Atasan</label>
                  <select name="parentId" defaultValue={p.parentId ?? ''} className="input-tkd !py-2 text-sm">
                    <option value="">— Tidak ada (tingkat atas) —</option>
                    {semua.filter(x => x.id !== p.id).map(x => <option key={x.id} value={x.id}>{x.nama} – {x.jabatan}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Ganti foto (opsional)</label>
                  <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs text-[var(--tkd-muted)] file:mr-2 file:rounded-md file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--tkd-primary)]" />
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      const data = new FormData()
                      data.set('id', p.id)
                      await deleteOfficer(data)
                      return { success: true }
                    }}
                    prompt={`Hapus pengurus ${p.nama}?`}
                    description="Bawahan dari pengurus ini akan menjadi tingkat atas."
                    successMessage="Pengurus dihapus"
                    buttonText="Hapus"
                    buttonClass="btn-outline btn-sm"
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
