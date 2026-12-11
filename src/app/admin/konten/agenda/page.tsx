import prisma from '@/lib/prisma'
import { saveEvent, deleteEvent } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export const metadata = { title: 'Kelola Agenda' }

const KATEGORI = ['Kejuaraan', 'Ujian', 'Latihan', 'Lainnya']

function toLocalInput(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default async function KelolaAgenda({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const agenda = await prisma.event.findMany({ orderBy: { tanggal: 'desc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Agenda</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Kejuaraan, ujian, dan kegiatan yang tampil di halaman Agenda.</p>
      </div>

      {params.error && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Judul, deskripsi, tanggal, dan lokasi wajib diisi.</div>}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Agenda disimpan.</div>}

      <details className="card-surface mb-6" open={agenda.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah agenda</summary>
        <form action={saveEvent} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Judul</label>
            <input name="judul" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Kategori</label>
            <select name="kategori" className="input-tkd">
              {KATEGORI.map(k => <option key={k}>{k}</option>)}
            </select>
          </div>
          <div>
            <label className="label-tkd">Tanggal &amp; waktu</label>
            <input name="tanggal" type="datetime-local" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Lokasi</label>
            <input name="lokasi" required className="input-tkd" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Deskripsi</label>
            <textarea name="deskripsi" required rows={3} className="input-tkd" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Poster (opsional)</label>
            <input name="poster" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan agenda</button>
          </div>
        </form>
      </details>

      <div className="card-surface overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar agenda ({agenda.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {agenda.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada agenda.</div>
          ) : agenda.map(item => (
            <details key={item.id} className="p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-[var(--tkd-ink)]">{item.judul}</p>
                  <p className="mt-1 text-xs text-[var(--tkd-muted)]">
                    {item.tanggal.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} · {item.lokasi}
                  </p>
                  <span className="chip chip-maroon mt-1.5">{item.kategori}</span>
                </div>
                <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
              </summary>
              <form action={saveEvent} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Judul</label>
                  <input name="judul" defaultValue={item.judul} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Kategori</label>
                  <select name="kategori" defaultValue={item.kategori} className="input-tkd !py-2 text-sm">
                    {KATEGORI.map(k => <option key={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Tanggal &amp; waktu</label>
                  <input name="tanggal" type="datetime-local" defaultValue={toLocalInput(item.tanggal)} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Lokasi</label>
                  <input name="lokasi" defaultValue={item.lokasi} required className="input-tkd !py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tkd !mb-1 !text-xs">Deskripsi</label>
                  <textarea name="deskripsi" defaultValue={item.deskripsi} rows={3} required className="input-tkd !py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tkd !mb-1 !text-xs">Ganti poster (opsional)</label>
                  <input name="poster" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs text-[var(--tkd-muted)] file:mr-2 file:rounded-md file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--tkd-primary)]" />
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      const data = new FormData()
                      data.set('id', item.id)
                      await deleteEvent(data)
                      return { success: true }
                    }}
                    prompt={`Hapus agenda "${item.judul}"?`}
                    successMessage="Agenda dihapus"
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
