import prisma from '@/lib/prisma'
import { createPrestasi, deletePrestasi } from "@/app/actions/konten"
import Image from 'next/image'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaPrestasi() {
  const prestasi = await prisma.achievement.findMany({ orderBy: { tahun: 'desc' } })

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Prestasi</h1></div>

      <div className="card-surface p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Prestasi</h2>
        <form action={createPrestasi} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-tkd">Judul Prestasi</label>
              <input required name="judul" type="text" placeholder="Juara 1 Kyorugi Putra" className="input-tkd" />
            </div>
            <div>
              <label className="label-tkd">Kejuaraan</label>
              <input required name="kejuaraan" type="text" placeholder="Nama kejuaraan" className="input-tkd" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-tkd">Nama Atlet</label>
              <input required name="namaAtlet" type="text" className="input-tkd" />
            </div>
            <div>
              <label className="label-tkd">Kategori</label>
              <input required name="kategori" type="text" placeholder="Kyorugi / Poomsae" className="input-tkd" />
            </div>
            <div>
              <label className="label-tkd">Tahun</label>
              <input required name="tahun" type="number" defaultValue={new Date().getFullYear()} className="input-tkd" />
            </div>
          </div>
          <div>
            <label className="label-tkd">Foto Atlet (opsional, JPG/PNG/WEBP, maks 2MB)</label>
            <input
              type="file"
              name="foto"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="block text-sm text-[var(--tkd-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)] hover:file:bg-[var(--tkd-primary-tint)]/70"
            />
          </div>
          <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)] transition-colors">Simpan</button>
        </form>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-[var(--tkd-line)]"><h2 className="font-bold text-[var(--tkd-ink)]">Daftar Prestasi ({prestasi.length})</h2></div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {prestasi.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada prestasi.</div>
          ) : prestasi.map((item) => (
            <div key={item.id} className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {item.fotoUrl ? (
                  <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[var(--tkd-primary-tint)] shrink-0">
                    <Image src={item.fotoUrl} alt={item.namaAtlet} fill className="object-cover" unoptimized />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-[var(--tkd-primary-dark)] flex items-center justify-center text-white text-xl font-bold shrink-0">
                    🏆
                  </div>
                )}
                <div>
                  <p className="font-medium text-[var(--tkd-ink)] text-sm">{item.judul}</p>
                  <p className="text-xs text-[var(--tkd-muted)]">{item.kejuaraan} • {item.namaAtlet} • {item.tahun}</p>
                </div>
              </div>
              <ConfirmButton
                action={async () => {
                  'use server'
                  await deletePrestasi(item.id)
                  return { success: true }
                }}
                prompt="Hapus prestasi ini?"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
