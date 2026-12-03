import Link from 'next/link'
import prisma from '@/lib/prisma'

export default async function DokumenPage() {
  const docs = await prisma.document.findMany()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Unduhan Dokumen</h1>
      <section className="mb-6 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/60 p-5">
        <h2 className="font-bold text-[var(--tkd-ink)]">Template surat dan serah terima</h2>
        <p className="mt-1 text-sm text-[var(--tkd-ink)]/80">Template siap cetak dipindahkan ke halaman khusus agar lebih mudah dibuka dan diunduh dari ponsel.</p>
        <Link href="/anggota/surat" className="btn-primary btn-sm mt-3">Buka Surat &amp; Cetak</Link>
      </section>
      <ul className="card-surface divide-y">
        {docs.length === 0 ? <li className="p-6 text-[var(--tkd-muted)]">Tidak ada dokumen</li> : docs.map(d => (
          <li key={d.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-bold">{d.judul}</p>
              <p className="text-xs text-[var(--tkd-muted)]">{d.kategori}</p>
              {d.keterangan && <p className="text-sm text-[var(--tkd-muted)] mt-1">{d.keterangan}</p>}
            </div>
            <a href={d.fileUrl} download className="text-[var(--tkd-primary)] font-medium text-sm">Unduh</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
