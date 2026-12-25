import Link from 'next/link'
import prisma from '@/lib/prisma'
import { updateRegistrationStatus, deleteRegistration } from '@/app/actions/admin'
import ConfirmButton from '@/components/ConfirmButton'
import CopyTextButton from '@/components/CopyTextButton'
import { Download, FileSpreadsheet, FileText, Printer, Search, Trash2, X } from 'lucide-react'

const statusLabels: Record<string, string> = {
  PENDING: 'Menunggu',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
}

const statusStyles: Record<string, string> = {
  PENDING: 'chip chip-gold',
  APPROVED: 'chip chip-maroon',
  REJECTED: 'chip chip-muted',
}

export const metadata = { title: 'Pendaftaran' }

export default async function PendaftaranAdmin({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; sort?: string; ok?: string; error?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()
  const status = ['PENDING', 'APPROVED', 'REJECTED'].includes(params.status ?? '') ? params.status! : ''
  const sort = params.sort === 'nama' ? 'nama' : 'terbaru'

  const registrations = await prisma.registration.findMany({
    where: {
      ...(status ? { status: status as 'PENDING' | 'APPROVED' | 'REJECTED' } : {}),
      ...(q
        ? {
            OR: [
              { nama: { contains: q } },
              { nim: { contains: q } },
              { email: { contains: q } },
              { noWa: { contains: q } },
              { asalInstansi: { contains: q } },
              { fakultas: { contains: q } },
              { prodi: { contains: q } },
              { alamatAsal: { contains: q } },
              { alamatDomisili: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: sort === 'nama' ? { nama: 'asc' } : { createdAt: 'desc' },
  })

  const counts = await prisma.registration.groupBy({ by: ['status'], _count: { _all: true } })
  const countByStatus = Object.fromEntries(counts.map(c => [c.status, c._count._all]))

  const exportQuery = new URLSearchParams()
  if (q) exportQuery.set('q', q)
  if (status) exportQuery.set('status', status)
  if (sort) exportQuery.set('sort', sort)

  const summary = [
    'Daftar Pendaftar UKM Taekwondo UBG',
    q ? `Pencarian: ${q}` : 'Semua pendaftar',
    status ? `Status: ${statusLabels[status]}` : 'Semua status',
    '',
    ...registrations.map((r, i) => `${i + 1}. ${r.nama} (${r.nim || 'NIM/NISN -'}) — ${r.asalInstansi}, WA ${r.noWa} — ${statusLabels[r.status]}`),
  ].join('\n')

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Pendaftaran Anggota</h1>
          <p className="mt-1 text-[var(--tkd-muted)]">
            {registrations.length} data ditampilkan. Data pendaftar hanya dapat dilihat admin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/admin/pendaftaran/export?format=xlsx&${exportQuery}`} className="btn-outline btn-sm">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
          </a>
          <a href={`/api/admin/pendaftaran/export?format=docx&${exportQuery}`} className="btn-outline btn-sm">
            <FileText className="h-3.5 w-3.5" /> Word
          </a>
          <a href={`/api/admin/pendaftaran/export?format=pdf&${exportQuery}`} className="btn-outline btn-sm">
            <Printer className="h-3.5 w-3.5" /> PDF
          </a>
          <CopyTextButton text={summary} label="Salin ringkasan" />
        </div>
      </div>

      {params.error === 'invalid' && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Data yang dikirim tidak valid.</div>
      )}
      {params.ok === 'status' && (
        <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Status pendaftaran diperbarui.</div>
      )}

      <form method="get" className="card-surface mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tkd-muted)]" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari nama, NIM, email, WA, instansi, alamat…"
            className="input-tkd !pl-10"
          />
        </div>
        <select name="status" defaultValue={status} className="input-tkd sm:w-44">
          <option value="">Semua status</option>
          <option value="PENDING">Menunggu ({countByStatus.PENDING ?? 0})</option>
          <option value="APPROVED">Disetujui ({countByStatus.APPROVED ?? 0})</option>
          <option value="REJECTED">Ditolak ({countByStatus.REJECTED ?? 0})</option>
        </select>
        <select name="sort" defaultValue={sort} className="input-tkd sm:w-44">
          <option value="terbaru">Terbaru</option>
          <option value="nama">Nama A–Z</option>
        </select>
        <button type="submit" className="btn-primary btn-sm">
          <Search className="h-3.5 w-3.5" /> Terapkan
        </button>
        {(q || status) && (
          <Link href="/admin/pendaftaran" className="inline-flex items-center gap-1 text-sm font-medium text-[var(--tkd-primary)] hover:underline">
            <X className="h-3.5 w-3.5" /> Reset
          </Link>
        )}
      </form>

      {registrations.length === 0 ? (
        <div className="card-surface p-12 text-center text-[var(--tkd-muted)]">
          {q || status ? 'Tidak ada data yang cocok dengan filter.' : 'Belum ada pendaftar.'}
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map(reg => (
            <div key={reg.id} className="card-surface overflow-hidden">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-[var(--tkd-ink)]">{reg.nama}</h2>
                    <span className={statusStyles[reg.status]}>{statusLabels[reg.status]}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--tkd-muted)]">
                    {reg.asalInstansi} · NIM/NISN {reg.nim || '—'} · Angkatan {reg.angkatan || '—'} · {reg.baruPertamaKali ? 'Pemula (baru pertama kali)' : `Sabuk ${reg.sabukSaatIni || '—'}`}
                  </p>
                  <div className="mt-3 grid gap-x-6 gap-y-1 text-sm text-[var(--tkd-muted)] sm:grid-cols-2">
                    <p>{reg.fakultas || reg.prodi ? `${reg.fakultas || '—'} — ${reg.prodi || '—'}` : 'Bukan mahasiswa UBG'}</p>
                    <p><a href={`mailto:${reg.email}`} className="hover:text-[var(--tkd-primary)]">{reg.email}</a></p>
                    <p><a href={`https://wa.me/${reg.noWa.replace(/\D/g, '').replace(/^0/, '62')}`} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--tkd-primary)]">WA {reg.noWa}</a></p>
                    <p>Daftar {reg.createdAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                  <div className="mt-2 space-y-1 text-sm leading-relaxed text-[var(--tkd-muted)]">
                    <p><span className="font-medium text-[var(--tkd-ink)]">Alamat asal:</span> {reg.alamatAsal || '—'}</p>
                    <p><span className="font-medium text-[var(--tkd-ink)]">Domisili:</span> {reg.alamatDomisili || '—'}</p>
                    <p><span className="font-medium text-[var(--tkd-ink)]">Komitmen:</span> {reg.komitmen ? 'Ya, siap mengikuti aturan dan menerima sanksi' : 'Belum dikonfirmasi'}</p>
                  </div>
                  <p className="mt-3 rounded-lg bg-[var(--tkd-bg)] p-3 text-sm leading-relaxed text-[var(--tkd-muted)]">{reg.alasan}</p>
                  {reg.catatanAdmin && (
                    <p className="mt-2 text-xs text-[var(--tkd-gold-ink)]">Catatan admin: {reg.catatanAdmin}</p>
                  )}
                </div>

                <div className="w-full shrink-0 space-y-2 sm:w-64">
                  <details className="rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-bg)]/60">
                    <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-[var(--tkd-primary)]">Edit status &amp; catatan</summary>
                    <form action={updateRegistrationStatus} className="space-y-2 border-t border-[var(--tkd-line)] p-3">
                      <input type="hidden" name="id" value={reg.id} />
                      <select name="status" defaultValue={reg.status} className="input-tkd !py-2 text-sm">
                        <option value="PENDING">Menunggu</option>
                        <option value="APPROVED">Disetujui</option>
                        <option value="REJECTED">Ditolak</option>
                      </select>
                      <input name="catatan" defaultValue={reg.catatanAdmin ?? ''} placeholder="Catatan admin (opsional)" className="input-tkd !py-2 text-sm" />
                      <button type="submit" className="btn-primary btn-sm w-full">Simpan status</button>
                    </form>
                  </details>
                  <div className="flex items-center justify-between gap-2">
                    <a href={`/api/admin/pendaftaran/export?format=xlsx&id=${reg.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tkd-primary)] hover:underline">
                      <Download className="h-3.5 w-3.5" /> Unduh data
                    </a>
                    <ConfirmButton
                      action={async () => {
                        'use server'
                        const data = new FormData()
                        data.set('id', reg.id)
                        await deleteRegistration(data)
                        return { success: true }
                      }}
                      prompt={`Hapus pendaftaran ${reg.nama}?`}
                      description="Data pendaftar akan dihapus permanen dari daftar."
                      successMessage="Pendaftaran dihapus"
                      buttonText={<><Trash2 className="h-3.5 w-3.5" /> Hapus</>}
                      buttonClass="inline-flex items-center gap-1 text-xs font-medium text-[var(--tkd-primary)] px-2 py-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
