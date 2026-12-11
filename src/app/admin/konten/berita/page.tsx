import prisma from '@/lib/prisma'
import Image from 'next/image'
import { saveNews, deleteNews } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import { ExternalLink, Newspaper } from 'lucide-react'

export const metadata = { title: 'Kelola Berita' }

const inputClass = 'input-tkd'
const labelClass = 'label-tkd'

export default async function KelolaBerita({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const berita = await prisma.news.findMany({ orderBy: { createdAt: 'desc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Berita</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Kurasi berita dari sumber eksternal: tempel ringkasan, foto, dan tautan sumbernya.</p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {params.error === 'sumber' ? 'Tautan sumber harus diawali http:// atau https://.' : 'Judul dan isi berita wajib diisi.'}
        </div>
      )}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Berita disimpan.</div>}

      <details className="card-surface mb-6" open={berita.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah berita</summary>
        <form action={saveNews} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Judul</label>
            <input name="judul" required minLength={4} maxLength={200} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Kategori</label>
            <input name="kategori" defaultValue="Kejuaraan" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select name="status" className={inputClass}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Publikasikan</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Ringkasan / isi berita</label>
            <textarea name="isi" required rows={6} minLength={20} className={inputClass} placeholder="Tulis ringkasan berita dengan bahasa sendiri, bukan menyalin penuh." />
          </div>
          <div>
            <label className={labelClass}>Nama sumber</label>
            <input name="sumberNama" className={inputClass} placeholder="Contoh: Lombok Post" />
          </div>
          <div>
            <label className={labelClass}>URL sumber</label>
            <input name="sumberUrl" type="url" className={inputClass} placeholder="https://..." />
          </div>
          <div>
            <label className={labelClass}>Foto (opsional)</label>
            <input name="gambar" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
          </div>
          <div>
            <label className={labelClass}>Tanggal terbit</label>
            <input name="tanggalTerbit" type="date" className={inputClass} />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Kosongkan untuk memakai tanggal hari ini saat dipublikasikan.</p>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan berita</button>
          </div>
        </form>
      </details>

      <div className="card-surface overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar berita ({berita.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {berita.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada berita.</div>
          ) : berita.map(item => (
            <details key={item.id} className="p-5">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[var(--tkd-primary-tint)]">
                    {item.gambarUrl ? (
                      <Image src={item.gambarUrl} alt={item.judul} fill className="object-cover" unoptimized />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-[var(--tkd-primary)]"><Newspaper className="h-5 w-5" /></span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--tkd-ink)]">{item.judul}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[var(--tkd-muted)]">{item.kategori}</span>
                      <span className={item.status === 'PUBLISHED' ? 'chip chip-gold' : 'chip chip-muted'}>{item.status === 'PUBLISHED' ? 'Terbit' : 'Draft'}</span>
                      {item.sumberNama && <span className="inline-flex items-center gap-1 text-xs text-[var(--tkd-muted)]"><ExternalLink className="h-3 w-3" />{item.sumberNama}</span>}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
              </summary>

              <form action={saveNews} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <div className="sm:col-span-2">
                  <label className={labelClass}>Judul</label>
                  <input name="judul" defaultValue={item.judul} required className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Kategori</label>
                  <input name="kategori" defaultValue={item.kategori} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select name="status" defaultValue={item.status} className={inputClass}>
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Publikasikan</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Ringkasan / isi</label>
                  <textarea name="isi" defaultValue={item.isi} rows={6} required className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Nama sumber</label>
                  <input name="sumberNama" defaultValue={item.sumberNama ?? ''} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>URL sumber</label>
                  <input name="sumberUrl" type="url" defaultValue={item.sumberUrl ?? ''} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Ganti foto (opsional)</label>
                  <input name="gambar" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
                </div>
                <div>
                  <label className={labelClass}>Tanggal terbit</label>
                  <input name="tanggalTerbit" type="date" defaultValue={item.tanggalTerbit ? item.tanggalTerbit.toISOString().slice(0, 10) : ''} className={inputClass} />
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      const data = new FormData()
                      data.set('id', item.id)
                      await deleteNews(data)
                      return { success: true }
                    }}
                    prompt={`Hapus berita "${item.judul}"?`}
                    description="Berita dan fotonya akan dihapus permanen."
                    successMessage="Berita dihapus"
                    buttonText="Hapus berita"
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
