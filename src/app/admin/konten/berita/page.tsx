import prisma from '@/lib/prisma'
import { createBerita, updateBerita } from "@/app/actions/konten"
import { DeleteBeritaButton } from "@/components/DeleteBeritaButton"

export default async function KelolaBerita() {
  const berita = await prisma.news.findMany({ orderBy: { createdAt: 'desc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Berita</h1>
      </div>

      {/* Form Tambah */}
      <div className="card-surface p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Berita Baru</h2>
        <form action={createBerita} className="space-y-4">
          <div>
            <label className="label-tkd">Judul</label>
            <input required name="judul" type="text" className="input-tkd" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-tkd">Kategori</label>
              <input required name="kategori" type="text" placeholder="Pengumuman, Prestasi, dll" className="input-tkd" />
            </div>
            <div>
              <label className="label-tkd">Status</label>
              <select name="status" className="input-tkd">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Publikasikan</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-tkd">Isi Berita</label>
            <textarea required name="isi" rows={5} className="input-tkd"></textarea>
          </div>
          <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)] transition-colors">
            Simpan Berita
          </button>
        </form>
      </div>

      {/* Daftar Berita */}
      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-[var(--tkd-line)]">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Berita ({berita.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {berita.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada berita.</div>
          ) : (
            berita.map((item) => (
                <details key={item.id} className="p-5 group">
                  <summary className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-[var(--tkd-ink)] text-sm">{item.judul}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs text-[var(--tkd-muted)]">{item.kategori}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${item.status === 'PUBLISHED' ? 'chip chip-gold' : 'bg-[var(--tkd-primary-tint)] text-[var(--tkd-muted)]'}`}>{item.status}</span>
                  </div>
                </div>
                <span className="text-xs text-[var(--tkd-primary)]">Edit rincian ↓</span>
                  </summary>
                  <form action={updateBerita.bind(null, item.id)} className="mt-4 space-y-3 border-t pt-4">
                    <input required name="judul" defaultValue={item.judul} className="input-tkd" />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input required name="kategori" defaultValue={item.kategori} className="input-tkd" />
                      <select name="status" defaultValue={item.status} className="input-tkd"><option value="DRAFT">Draft</option><option value="PUBLISHED">Publikasikan</option></select>
                    </div>
                    <textarea required name="isi" defaultValue={item.isi} rows={5} className="input-tkd" />
                    <div className="flex items-center gap-3"><button type="submit" className="btn-primary btn-sm">Simpan perubahan</button><DeleteBeritaButton id={item.id} /></div>
                  </form>
                </details>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
