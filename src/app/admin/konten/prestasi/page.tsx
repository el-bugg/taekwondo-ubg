import prisma from '@/lib/prisma'
import Image from 'next/image'
import { saveAchievement, deleteAchievement } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import { Trophy } from 'lucide-react'

export const metadata = { title: 'Kelola Prestasi' }

export default async function KelolaPrestasi({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const prestasi = await prisma.achievement.findMany({ orderBy: [{ tahun: 'desc' }, { judul: 'asc' }] })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Prestasi</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Catat prestasi atlet yang sudah terverifikasi.</p>
      </div>

      {params.error && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Semua kolom wajib diisi, termasuk tahun.</div>}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Prestasi disimpan.</div>}

      <details className="card-surface mb-6" open={prestasi.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah prestasi</summary>
        <form action={saveAchievement} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Judul prestasi</label>
            <input name="judul" required className="input-tkd" placeholder="Juara 1 Kyorugi Putra" />
          </div>
          <div>
            <label className="label-tkd">Kejuaraan</label>
            <input name="kejuaraan" required className="input-tkd" placeholder="Nama kejuaraan" />
          </div>
          <div>
            <label className="label-tkd">Nama atlet</label>
            <input name="namaAtlet" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Kategori</label>
            <input name="kategori" required className="input-tkd" placeholder="Kyorugi / Poomsae" />
          </div>
          <div>
            <label className="label-tkd">Tahun</label>
            <input name="tahun" type="number" min={2000} max={2100} defaultValue={new Date().getFullYear()} required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Foto atlet (opsional)</label>
            <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan prestasi</button>
          </div>
        </form>
      </details>

      <div className="card-surface overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar prestasi ({prestasi.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {prestasi.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada prestasi.</div>
          ) : prestasi.map(item => (
            <details key={item.id} className="p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {item.fotoUrl ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[var(--tkd-primary-tint)]">
                      <Image src={item.fotoUrl} alt={item.namaAtlet} fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><Trophy className="h-5 w-5" /></div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--tkd-ink)]">{item.judul}</p>
                    <p className="truncate text-xs text-[var(--tkd-muted)]">{item.kejuaraan} · {item.namaAtlet} · {item.tahun}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
              </summary>
              <form action={saveAchievement} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Judul</label>
                  <input name="judul" defaultValue={item.judul} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Kejuaraan</label>
                  <input name="kejuaraan" defaultValue={item.kejuaraan} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Nama atlet</label>
                  <input name="namaAtlet" defaultValue={item.namaAtlet} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Kategori</label>
                  <input name="kategori" defaultValue={item.kategori} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Tahun</label>
                  <input name="tahun" type="number" min={2000} max={2100} defaultValue={item.tahun} required className="input-tkd !py-2 text-sm" />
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
                      data.set('id', item.id)
                      await deleteAchievement(data)
                      return { success: true }
                    }}
                    prompt={`Hapus prestasi "${item.judul}"?`}
                    successMessage="Prestasi dihapus"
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
