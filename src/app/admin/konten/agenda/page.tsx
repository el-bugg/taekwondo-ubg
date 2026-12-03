import prisma from '@/lib/prisma'
import { createAgenda, updateAgenda, deleteAgenda } from "@/app/actions/konten"
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaAgenda() {
  const agenda = await prisma.event.findMany({ orderBy: { tanggal: 'desc' } })

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Agenda</h1></div>

      <div className="card-surface p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Agenda</h2>
        <form action={createAgenda} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-tkd">Judul</label>
              <input required name="judul" type="text" className="input-tkd" />
            </div>
            <div>
              <label className="label-tkd">Kategori</label>
              <select name="kategori" className="input-tkd">
                <option>Kejuaraan</option>
                <option>Ujian</option>
                <option>Latihan</option>
                <option>Lainnya</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-tkd">Tanggal</label>
              <input required name="tanggal" type="datetime-local" className="input-tkd" />
            </div>
            <div>
              <label className="label-tkd">Lokasi</label>
              <input required name="lokasi" type="text" className="input-tkd" />
            </div>
          </div>
          <div>
            <label className="label-tkd">Deskripsi</label>
            <textarea required name="deskripsi" rows={3} className="input-tkd"></textarea>
          </div>
          <button type="submit" className="btn-primary btn-sm transition-colors">Simpan</button>
        </form>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-[var(--tkd-line)]"><h2 className="font-bold text-[var(--tkd-ink)]">Daftar Agenda</h2></div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {agenda.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada agenda.</div>
          ) : agenda.map((item) => (
            <details key={item.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-[var(--tkd-ink)] text-sm">{item.judul}</p>
                <p className="text-xs text-[var(--tkd-muted)] mt-1">{item.tanggal.toLocaleDateString('id-ID')} • {item.lokasi}</p>
                <span className="chip chip-maroon">{item.kategori}</span>
              </div>
              </summary>
              <form action={updateAgenda.bind(null, item.id)} className="mt-4 space-y-3 border-t pt-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="judul" defaultValue={item.judul} className="input-tkd" />
                  <select name="kategori" defaultValue={item.kategori} className="input-tkd"><option>Kejuaraan</option><option>Ujian</option><option>Latihan</option><option>Lainnya</option></select>
                  <input required name="tanggal" type="datetime-local" defaultValue={new Date(item.tanggal.getTime() - item.tanggal.getTimezoneOffset() * 60000).toISOString().slice(0, 16)} className="input-tkd" />
                  <input required name="lokasi" defaultValue={item.lokasi} className="input-tkd" />
                </div>
                <textarea required name="deskripsi" defaultValue={item.deskripsi} rows={3} className="input-tkd" />
                <div className="flex items-center justify-between"><button type="submit" className="btn-primary btn-sm">Simpan perubahan</button><ConfirmButton
                action={async () => {
                  'use server'
                  await deleteAgenda(item.id)
                  return { success: true }
                }}
                prompt="Hapus agenda ini?"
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
