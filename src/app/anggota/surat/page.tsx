import Link from 'next/link'
import { Info } from 'lucide-react'
import LetterTemplateCards from '@/components/LetterTemplateCards'

export default function SuratAnggotaPage() {
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-2">Surat &amp; Berita Acara</h1>
      <p className="text-sm text-[var(--tkd-muted)] mb-6">
        Template resmi UKM Taekwondo UBG untuk anggota dan pengurus. Halaman ini tidak dapat diakses tanpa masuk ke akun.
      </p>

      <section className="mb-6 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/60 p-5">
        <h2 className="flex items-center gap-2 font-semibold text-[var(--tkd-ink)]">
          <Info className="h-4 w-4 text-[var(--tkd-primary)]" /> Cara memakai template
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-[var(--tkd-ink)]/80">
          <li>Buka template, lalu ganti semua teks dalam [KURUNG] dengan data yang benar.</li>
          <li>Periksa nomor surat, tanggal, tujuan, dan nama pengurus penanda tangan.</li>
          <li>Cetak atau simpan sebagai PDF dari dialog cetak browser (Ctrl/Cmd + P).</li>
          <li>Setelah ditandatangani, unggah versi final melalui menu Dokumen agar arsip pengurus berikutnya lengkap.</li>
        </ol>
      </section>

      <LetterTemplateCards />

      <p className="mt-6 text-sm text-[var(--tkd-muted)]">
        Arsip surat final dan dokumen lain tersedia di{' '}
        <Link href="/anggota/dokumen" className="font-semibold text-[var(--tkd-primary)] underline">halaman Dokumen</Link>.
      </p>
    </div>
  )
}
