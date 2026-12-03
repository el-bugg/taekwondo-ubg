import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createDokumen, updateDokumen, deleteDokumen } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaDokumen() {
  await requireRole('ADMIN')
  const dokumen = await prisma.document.findMany({ orderBy: { judul: 'asc' } })

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-6">Kelola Dokumen</h1>

      <div className="card-surface p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Dokumen</h2>
        <form action={createDokumen} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Judul</label>
            <input name="judul" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Kategori</label>
            <input name="kategori" required placeholder="AD/ART, SOP, dll" className="input-tkd" />
          </div>
          <div className="col-span-2">
            <label className="label-tkd">Keterangan untuk pengurus berikutnya</label>
            <textarea name="keterangan" rows={2} placeholder="Contoh: perbarui tahun/periode, nama pejabat, tujuan surat, alamat penerima, dan tanggal sebelum digunakan." className="input-tkd" />
          </div>
          <div className="col-span-2">
            <label className="label-tkd">File (PDF/DOCX/XLSX, maks 5MB)</label>
            <input
              type="file"
              name="file"
              required
              accept=".pdf,.docx,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="input-tkd !p-0 !border-0 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)] hover:file:bg-[var(--tkd-primary-tint)]/70"
            />
          </div>
          <div className="col-span-2">
            <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)]">
              Simpan Dokumen
            </button>
          </div>
        </form>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-[var(--tkd-line)]">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Dokumen ({dokumen.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {dokumen.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada dokumen.</div>
          ) : dokumen.map(d => (
            <details key={d.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📄</span>
                  <div>
                    <p className="font-medium">{d.judul}</p>
                    <p className="text-sm text-[var(--tkd-muted)]">
                      {d.kategori} •{' '}
                      <a
                        href={d.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--tkd-primary)] underline"
                      >
                        Unduh
                      </a>
                    </p>
                    {d.keterangan && <p className="text-xs text-[var(--tkd-muted)] mt-1 max-w-2xl">Catatan: {d.keterangan}</p>}
                  </div>
                </div>
                <span className="text-xs text-[var(--tkd-primary)] group-open:hidden">Edit</span>
              </summary>
              <form action={updateDokumen.bind(null, d.id)} className="grid grid-cols-1 gap-3 sm:grid-cols-2 mt-3 border-t pt-3">
                <div>
                  <label className="label-tkd !text-xs">Judul</label>
                  <input name="judul" defaultValue={d.judul} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Kategori</label>
                  <input name="kategori" defaultValue={d.kategori} className="input-tkd" />
                </div>
                <div className="col-span-2">
                  <label className="label-tkd !text-xs">Keterangan untuk pengurus berikutnya</label>
                  <textarea name="keterangan" defaultValue={d.keterangan || ''} rows={2} className="input-tkd" />
                </div>
                <div className="col-span-2">
                  <label className="label-tkd !text-xs">Ganti File (kosongkan jika tidak berubah)</label>
                  <input
                    type="file"
                    name="file"
                    accept=".pdf,.docx,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    className="block text-xs text-[var(--tkd-muted)] file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)]"
                  />
                </div>
                <div className="col-span-2 flex gap-2">
                  <button type="submit" className="btn-primary btn-sm">
                    Simpan Perubahan
                  </button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      await deleteDokumen(d.id)
                      return { success: true }
                    }}
                    prompt="Hapus dokumen ini?"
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
