import prisma from '@/lib/prisma'
import Link from 'next/link'
import { Pencil, Users } from 'lucide-react'

export const metadata = { title: 'Data Anggota' }

const TIDAK_TERSEDIA = 'Tidak tersedia'

function valueOrMissing(value: string | null | undefined) {
  const clean = value?.trim()
  return clean ? clean : null
}

export default async function KelolaAnggotaPage() {
  const members = await prisma.member.findMany({ orderBy: [{ urutan: 'asc' }, { nama: 'asc' }] })

  return (
    <div className="max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Data Anggota</h1>
        <p className="mt-1 text-sm text-[var(--tkd-muted)]">
          Daftar anggota yang tercatat dari beberapa sumber resmi: <strong>Proposal Pengajuan Inventaris UKM 2026</strong> (revisi 18 Desember 2026),
          daftar anggota pada proposal periode sebelumnya, <strong>Data Gabungan Anggota</strong> (8 Oktober 2025), <strong>Formulir Pendaftaran Anggota</strong>,
          <strong>Formulir Pendaftaran Mahasiswa Baru</strong>, dan <strong>Formulir Makrab 2025</strong>. Kolom yang belum tercatat di sumber ditampilkan <em>{TIDAK_TERSEDIA}</em> sampai data resmi dilengkapi.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="card-surface inline-flex items-center gap-2.5 px-4 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs text-[var(--tkd-muted)]">Total anggota tercatat</p>
            <p className="font-semibold text-[var(--tkd-ink)]">{members.length} orang</p>
          </div>
        </div>
        <p className="text-xs text-[var(--tkd-muted)]">
          Jumlah ini dipakai otomatis untuk kartu <strong>Anggota tercatat</strong> di beranda.
        </p>
      </div>

      {members.length === 0 ? (
        <div className="card-surface p-10 text-center text-[var(--tkd-muted)]">Belum ada data anggota.</div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="border-b border-[var(--tkd-line)] bg-[var(--tkd-bg)]">
                <tr className="text-xs uppercase tracking-wide text-[var(--tkd-muted)]">
                  <th className="w-16 px-4 py-3 font-semibold">No</th>
                  <th className="px-4 py-3 font-semibold">Nama</th>
                  <th className="px-4 py-3 font-semibold">NIM</th>
                  <th className="px-4 py-3 font-semibold">Program Studi</th>
                  <th className="px-4 py-3 font-semibold">Angkatan</th>
                  <th className="px-4 py-3 font-semibold">Kontak</th>
                  <th className="w-24 px-4 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tkd-line)]">
                {members.map((member, index) => {
                  const nim = valueOrMissing(member.nim)
                  const prodi = valueOrMissing(member.prodi)
                  const angkatan = valueOrMissing(member.angkatan)
                  const kontak = valueOrMissing(member.kontak)
                  return (
                    <tr key={member.id} className="align-top">
                      <td className="px-4 py-3 text-[var(--tkd-muted)]">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-[var(--tkd-ink)]">{member.nama}</td>
                      {[nim, prodi, angkatan, kontak].map((value, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-3">
                          {value ?? <span className="italic text-[var(--tkd-muted)]">{TIDAK_TERSEDIA}</span>}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/konten/anggota/${member.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--tkd-line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--tkd-primary)] transition-colors hover:border-[var(--tkd-primary)] hover:bg-[var(--tkd-primary-tint)]"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-[var(--tkd-muted)]">
        Catatan: daftar ini hanya dapat dilihat admin dan tidak ditampilkan di website publik. Sebagian entri hanya tercatat namanya saja, sehingga NIM, program studi, angkatan, atau kontak dibiarkan <em>{TIDAK_TERSEDIA}</em> dan tidak dikarang. Data anggota dapat dilengkapi atau diperbaiki admin melalui tombol <strong>Edit</strong> pada tiap baris.
      </p>
    </div>
  )
}
