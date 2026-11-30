import prisma from '@/lib/prisma'
import { createPrestasi, deletePrestasi } from "@/app/actions/konten"
import Image from 'next/image'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaPrestasi() {
  const prestasi = await prisma.achievement.findMany({ orderBy: { tahun: 'desc' } })

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Kelola Prestasi</h1></div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Prestasi</h2>
        <form action={createPrestasi} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Judul Prestasi</label>
              <input required name="judul" type="text" placeholder="Juara 1 Kyorugi Putra" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kejuaraan</label>
              <input required name="kejuaraan" type="text" placeholder="Nama kejuaraan" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Atlet</label>
              <input required name="namaAtlet" type="text" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <input required name="kategori" type="text" placeholder="Kyorugi / Poomsae" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
              <input required name="tahun" type="number" defaultValue={new Date().getFullYear()} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[var(--tkd-primary)] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto Atlet (opsional, JPG/PNG/WEBP, maks 2MB)</label>
            <input
              type="file"
              name="foto"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="block text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[var(--tkd-primary)] hover:file:bg-red-100"
            />
          </div>
          <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)] transition-colors">Simpan</button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100"><h2 className="font-bold text-gray-900">Daftar Prestasi ({prestasi.length})</h2></div>
        <div className="divide-y divide-gray-50">
          {prestasi.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Belum ada prestasi.</div>
          ) : prestasi.map((item) => (
            <div key={item.id} className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {item.fotoUrl ? (
                  <div className="relative w-14 h-14 rounded-full overflow-hidden bg-gray-100 shrink-0">
                    <Image src={item.fotoUrl} alt={item.namaAtlet} fill className="object-cover" unoptimized />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-red-900 flex items-center justify-center text-white text-xl font-bold shrink-0">
                    🏆
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900 text-sm">{item.judul}</p>
                  <p className="text-xs text-gray-400">{item.kejuaraan} • {item.namaAtlet} • {item.tahun}</p>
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
