import prisma from '@/lib/prisma'
import Link from 'next/link'
import { saveLetterTemplate, deleteLetterTemplate, toggleLetterVisibility } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import { Eye, EyeOff, FileText, Lock } from 'lucide-react'

export const metadata = { title: 'Kelola Surat' }

export default async function KelolaSuratPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const surat = await prisma.letterTemplate.findMany({ orderBy: [{ visibility: 'asc' }, { urutan: 'asc' }, { judul: 'asc' }] })

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Surat &amp; Dokumen</h1>
        <p className="mt-1 text-sm text-[var(--tkd-muted)]">
          Surat <strong>publik</strong> tampil di bagian Surat pada halaman Kontak untuk semua pengunjung. Surat <strong>privat</strong> hanya dapat diakses admin, misalnya inventaris atau dokumen internal.
        </p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {params.error === 'file' ? 'File surat wajib diunggah atau diisi dengan alamat file yang valid.' : 'Judul dan deskripsi wajib diisi.'}
        </div>
      )}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Surat disimpan.</div>}

      <details className="card-surface mb-6">
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah surat</summary>
        <form action={saveLetterTemplate} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Judul</label>
            <input name="judul" required className="input-tkd" placeholder="Surat izin orang tua" />
          </div>
          <div>
            <label className="label-tkd">Urutan</label>
            <input name="urutan" type="number" defaultValue={0} className="input-tkd" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Deskripsi</label>
            <textarea name="deskripsi" required rows={3} className="input-tkd" placeholder="Jelaskan kegunaan surat ini." />
          </div>
          <div>
            <label className="label-tkd">Visibilitas</label>
            <select name="visibility" defaultValue="PUBLIC" className="input-tkd">
              <option value="PUBLIC">Publik (dapat diunduh pengunjung)</option>
              <option value="PRIVATE">Privat (hanya admin)</option>
            </select>
          </div>
          <div>
            <label className="label-tkd">Path/URL file (opsional jika unggah)</label>
            <input name="fileUrl" className="input-tkd" placeholder="/templates/surat-izin-orang-tua.html" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Unggah file PDF/DOCX (opsional)</label>
            <input name="file" type="file" accept=".pdf,.docx" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">
              Template publik tersedia: <code>/templates/surat-izin-orang-tua.html</code> dan <code>/templates/surat-keterangan-aktif-organisasi.html</code> (masing-masing juga tersedia dalam <code>.pdf</code> dan <code>.docx</code>). Untuk surat privat, wajib unggah file di sini agar tersimpan terlindungi; jangan menaruh dokumen privat di folder <code>/public</code> karena file di sana dapat diakses langsung lewat URL.
            </p>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan surat</button>
          </div>
        </form>
      </details>

      <div className="space-y-4">
        {surat.length === 0 ? (
          <div className="card-surface p-10 text-center text-[var(--tkd-muted)]">Belum ada surat atau dokumen.</div>
        ) : surat.map(item => (
          <div key={item.id} className="card-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-[var(--tkd-ink)]">{item.judul}</h2>
                  <span className={item.visibility === 'PUBLIC' ? 'chip chip-gold' : 'chip chip-muted'}>
                    {item.visibility === 'PUBLIC' ? 'Publik' : 'Privat'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--tkd-muted)]">{item.deskripsi}</p>
                <p className="mt-1 truncate text-xs text-[var(--tkd-muted)]">{item.fileUrl}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">
                  <FileText className="h-3.5 w-3.5" /> Buka
                </Link>
                <form action={toggleLetterVisibility}>
                  <input type="hidden" name="id" value={item.id} />
                  <button type="submit" className="btn-outline btn-sm">
                    {item.visibility === 'PUBLIC' ? <><EyeOff className="h-3.5 w-3.5" /> Jadikan privat</> : <><Eye className="h-3.5 w-3.5" /> Jadikan publik</>}
                  </button>
                </form>
                <ConfirmButton
                  action={async () => {
                    'use server'
                    const data = new FormData()
                    data.set('id', item.id)
                    await deleteLetterTemplate(data)
                    return { success: true }
                  }}
                  prompt={`Hapus surat "${item.judul}"?`}
                  description="File terkait akan dihapus bila tidak dipakai di tempat lain."
                  successMessage="Surat dihapus"
                  buttonText="Hapus"
                  buttonClass="btn-outline btn-sm"
                />
              </div>
            </div>

            <details className="mt-3">
              <summary className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--tkd-primary)]">Edit surat</summary>
              <form action={saveLetterTemplate} className="mt-3 grid gap-3 border-t border-[var(--tkd-line)] pt-3 sm:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Judul</label>
                  <input name="judul" defaultValue={item.judul} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Urutan</label>
                  <input name="urutan" type="number" defaultValue={item.urutan} className="input-tkd !py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tkd !mb-1 !text-xs">Deskripsi</label>
                  <textarea name="deskripsi" defaultValue={item.deskripsi} rows={2} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Visibilitas</label>
                  <select name="visibility" defaultValue={item.visibility} className="input-tkd !py-2 text-sm">
                    <option value="PUBLIC">Publik</option>
                    <option value="PRIVATE">Privat</option>
                  </select>
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Path/URL file</label>
                  <input name="fileUrl" defaultValue={item.fileUrl} className="input-tkd !py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tkd !mb-1 !text-xs">Ganti file (opsional)</label>
                  <input name="file" type="file" accept=".pdf,.docx" className="block w-full text-xs text-[var(--tkd-muted)] file:mr-2 file:rounded-md file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--tkd-primary)]" />
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                </div>
              </form>
            </details>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-bg)] p-4 text-sm text-[var(--tkd-muted)]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
        Surat privat tidak muncul di halaman publik. Buka melalui tombol Buka di atas saat login sebagai admin. File yang diunggah lewat form ini disimpan di penyimpanan terlindungi; path manual di folder <code>/public</code> tetap dapat diakses siapa pun yang tahu URL-nya.
      </div>
    </div>
  )
}
