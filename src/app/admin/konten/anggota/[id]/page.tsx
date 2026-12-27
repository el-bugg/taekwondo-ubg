import prisma from '@/lib/prisma'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { updateMember } from '@/app/actions/admin'
import { AlertCircle, ArrowLeft, CheckCircle2, Pencil } from 'lucide-react'

export const metadata = { title: 'Edit Anggota' }

const inputClass = 'input-tkd'
const labelClass = 'label-tkd'

const errorMessages: Record<string, string> = {
  validasi: 'Periksa kembali data anggota. Nama minimal 2 karakter, NIM 8–20 digit angka, angkatan 4 digit tahun, dan kontak maksimal 40 karakter.',
  nim: 'NIM tersebut sudah dipakai anggota lain.',
  invalid: 'Data anggota tidak ditemukan.',
}

export default async function EditAnggotaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const [{ id }, query] = await Promise.all([params, searchParams])
  const member = await prisma.member.findUnique({ where: { id } })
  if (!member) redirect('/admin/konten/anggota?error=invalid')

  return (
    <div className="max-w-2xl">
      <Link href="/admin/konten/anggota" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tkd-primary)] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Kembali ke daftar anggota
      </Link>

      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--tkd-ink)]">
          <Pencil className="h-5 w-5 text-[var(--tkd-primary)]" /> Edit Data Anggota
        </h1>
        <p className="mt-1 text-sm text-[var(--tkd-muted)]">
          Perbarui data anggota yang salah atau belum lengkap. Kolom yang dikosongkan akan tampil sebagai <em>Tidak tersedia</em> di daftar anggota.
        </p>
      </div>

      {query.ok === '1' && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> Data anggota berhasil disimpan.
        </div>
      )}
      {query.error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {errorMessages[query.error] ?? 'Terjadi kesalahan.'}
        </div>
      )}

      <form action={updateMember} className="card-surface space-y-4 p-6">
        <input type="hidden" name="id" value={member.id} />

        <div>
          <label htmlFor="nama" className={labelClass}>Nama lengkap</label>
          <input id="nama" name="nama" type="text" required minLength={2} maxLength={150} defaultValue={member.nama} className={inputClass} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nim" className={labelClass}>NIM</label>
            <input id="nim" name="nim" type="text" inputMode="numeric" pattern="\d{8,20}" maxLength={20} defaultValue={member.nim ?? ''} className={inputClass} placeholder="8–20 digit angka" />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Kosongkan jika belum tercatat. NIM tidak boleh sama dengan anggota lain.</p>
          </div>
          <div>
            <label htmlFor="angkatan" className={labelClass}>Angkatan</label>
            <input id="angkatan" name="angkatan" type="text" inputMode="numeric" pattern="\d{4}" maxLength={4} defaultValue={member.angkatan ?? ''} className={inputClass} placeholder="Contoh: 2024" />
          </div>
        </div>

        <div>
          <label htmlFor="prodi" className={labelClass}>Program studi</label>
          <input id="prodi" name="prodi" type="text" maxLength={100} defaultValue={member.prodi ?? ''} className={inputClass} />
        </div>

        <div>
          <label htmlFor="kontak" className={labelClass}>Kontak</label>
          <input id="kontak" name="kontak" type="text" maxLength={40} defaultValue={member.kontak ?? ''} className={inputClass} placeholder="Nomor WhatsApp / kontak yang tercatat" />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--tkd-line)] pt-4">
          <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
          <Link href="/admin/konten/anggota" className="btn-outline btn-sm">Batal</Link>
        </div>
        <p className="text-xs leading-relaxed text-[var(--tkd-muted)]">
          Perubahan hanya memengaruhi data anggota di panel admin dan jumlah anggota tercatat di beranda. Data ini tidak ditampilkan di halaman publik.
        </p>
      </form>
    </div>
  )
}
