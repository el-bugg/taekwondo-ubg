import prisma from '@/lib/prisma'
import Image from 'next/image'
import { saveAchievement, deleteAchievement } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import { Trophy } from 'lucide-react'
import { UBG_FACULTIES } from '@/lib/taekwondo'
import { TINGKAT_OPTIONS } from '@/lib/prestasi'

export const metadata = { title: 'Kelola Prestasi' }

type AchievementItem = {
  id?: string
  judul?: string
  kejuaraan?: string
  tingkat?: string | null
  kategori?: string
  namaAtlet?: string
  nim?: string | null
  jurusan?: string | null
  instagram?: string | null
  tahun?: number
  tanggal?: Date | null
  fotoUrl?: string | null
  deskripsi?: string | null
  beritaUrl?: string | null
}

function toDateInput(item?: AchievementItem) {
  if (item?.tanggal) return new Date(item.tanggal).toISOString().slice(0, 10)
  if (item?.tahun) return `${item.tahun}-01-01`
  return new Date().toISOString().slice(0, 10)
}

function AchievementFields({ item = {} }: { item?: AchievementItem }) {
  return (
    <>
      <div>
        <label className="label-tkd">Judul prestasi</label>
        <input name="judul" defaultValue={item.judul} required className="input-tkd" placeholder="Juara 1 Kyorugi Putra" />
      </div>
      <div>
        <label className="label-tkd">Kejuaraan</label>
        <input name="kejuaraan" defaultValue={item.kejuaraan} required className="input-tkd" placeholder="Nama kejuaraan" />
      </div>
      <div>
        <label className="label-tkd">Tingkat kejuaraan</label>
        <select name="tingkat" defaultValue={item.tingkat ?? ''} required className="input-tkd">
          <option value="">— Pilih tingkat kejuaraan —</option>
          {TINGKAT_OPTIONS.map(tingkat => (
            <option key={tingkat} value={tingkat}>{tingkat}</option>
          ))}
        </select>
        <p className="mt-1 text-xs text-[var(--tkd-muted)]">Menentukan urutan tampil di halaman Prestasi (Internasional → Nasional → Provinsi).</p>
      </div>
      <div>
        <label className="label-tkd">Nama atlet</label>
        <input name="namaAtlet" defaultValue={item.namaAtlet} required className="input-tkd" />
      </div>
      <div>
        <label className="label-tkd">NIM</label>
        <input name="nim" defaultValue={item.nim ?? ''} className="input-tkd" placeholder="Contoh: 2023010012" inputMode="numeric" />
      </div>
      <div>
        <label className="label-tkd">Program studi</label>
        <select name="jurusan" defaultValue={item.jurusan ?? ''} className="input-tkd">
          <option value="">— Pilih program studi —</option>
          {UBG_FACULTIES.map(faculty => (
            <optgroup key={faculty.name} label={faculty.name}>
              {faculty.prodi.map(prodi => (
                <option key={prodi} value={prodi}>{prodi}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <div>
        <label className="label-tkd">Kategori</label>
        <input name="kategori" defaultValue={item.kategori} required className="input-tkd" placeholder="Kyorugi / Poomsae" />
      </div>
      <div>
        <label className="label-tkd">Tanggal kegiatan</label>
        <input name="tanggal" type="date" defaultValue={toDateInput(item)} required className="input-tkd" />
        <p className="mt-1 text-xs text-[var(--tkd-muted)]">Tahun prestasi mengikuti tanggal kegiatan ini.</p>
      </div>
      <div>
        <label className="label-tkd">Instagram atlet (opsional)</label>
        <input name="instagram" defaultValue={item.instagram ?? ''} className="input-tkd" placeholder="@username atau tautan Instagram" />
      </div>
      <div className="sm:col-span-2">
        <label className="label-tkd">Deskripsi prestasi (opsional)</label>
        <textarea name="deskripsi" defaultValue={item.deskripsi ?? ''} rows={4} className="input-tkd" placeholder="Ceritakan singkat jalannya pertandingan atau pencapaian atlet." />
        <p className="mt-1 text-xs text-[var(--tkd-muted)]">Tampil di modal detail prestasi saat kartu diklik.</p>
      </div>
      <div className="sm:col-span-2">
        <label className="label-tkd">Tautan berita terkait (opsional)</label>
        <input name="beritaUrl" defaultValue={item.beritaUrl ?? ''} className="input-tkd" placeholder="/berita/judul-berita atau https://..." />
        <p className="mt-1 text-xs text-[var(--tkd-muted)]">Gunakan tautan berita di situs ini (diawali /) atau tautan lengkap http(s)://.</p>
      </div>
      <div>
        <label className="label-tkd">{item.fotoUrl ? 'Ganti foto (opsional)' : 'Foto atlet (opsional)'}</label>
        <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
      </div>
    </>
  )
}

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

      {params.error === 'tingkat' && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Tingkat kejuaraan harus dipilih dari daftar.</div>}
      {params.error === 'jurusan' && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Program studi harus dipilih dari daftar program studi Universitas Bumigora.</div>}
      {params.error === 'instagram' && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Username Instagram tidak valid. Gunakan format @username atau tautan instagram.com/username.</div>}
      {params.error === 'berita' && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Tautan berita tidak valid. Gunakan tautan internal yang diawali &quot;/&quot; atau URL lengkap http(s)://.</div>}
      {params.error && params.error !== 'tingkat' && params.error !== 'jurusan' && params.error !== 'instagram' && params.error !== 'berita' && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Semua kolom wajib diisi, termasuk nama atlet, kategori, dan tanggal kegiatan.</div>}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Prestasi disimpan.</div>}

      <details className="card-surface mb-6" open={prestasi.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah prestasi</summary>
        <form action={saveAchievement} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <AchievementFields />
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
                    <p className="truncate text-xs text-[var(--tkd-muted)]">{item.kejuaraan} · {item.namaAtlet} · {item.tahun}{item.tingkat ? ` · ${item.tingkat}` : ''}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
              </summary>
              <form action={saveAchievement} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <AchievementFields item={item} />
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
