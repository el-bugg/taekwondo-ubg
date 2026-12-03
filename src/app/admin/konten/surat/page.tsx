import Link from 'next/link'
import { requireRole } from '@/lib/authz'
import LetterTemplateCards from '@/components/LetterTemplateCards'

export default async function KelolaSuratPage() {
  await requireRole('ADMIN')

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-2">Surat &amp; Berita Acara</h1>
      <p className="text-sm text-[var(--tkd-muted)] mb-6">
        Template siap cetak yang juga tersedia untuk semua anggota di Area Anggota. Perbarui kontak, alamat, dan nama pengurus lewat menu Pengaturan Situs agar template selalu sesuai.
      </p>

      <LetterTemplateCards />

      <div className="card-surface mt-6 grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--tkd-ink)]">Arsip surat dan dokumen</h2>
          <p className="mt-1 text-sm text-[var(--tkd-muted)]">Unggah surat yang sudah ditandatangani, proposal, atau berkas PDF/DOCX lain.</p>
          <Link href="/admin/konten/dokumen" className="mt-3 inline-flex btn-primary btn-sm">Kelola Dokumen</Link>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[var(--tkd-ink)]">Data pada kop surat</h2>
          <p className="mt-1 text-sm text-[var(--tkd-muted)]">Alamat sekretariat, Instagram, dan nomor WhatsApp diambil dari pengaturan situs.</p>
          <Link href="/admin/pengaturan" className="mt-3 inline-flex btn-outline btn-sm">Buka Pengaturan</Link>
        </div>
      </div>
    </div>
  )
}
