import prisma from '@/lib/prisma'

export default async function DokumenPage() {
  const docs = await prisma.document.findMany()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Unduhan Dokumen</h1>
      <section className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-bold text-[var(--tkd-ink)]">Template surat dan serah terima</h2>
        <p className="mt-1 text-sm text-[var(--tkd-ink)]">Unduh lalu buka di browser atau Microsoft Word. Ganti semua teks [KURUNG], cek nama pengurus dan tujuan surat, lalu cetak/simpan sebagai PDF. Setiap template menyertakan catatan pembaruan untuk periode berikutnya.</p>
        <ul className="mt-3 list-disc pl-5 space-y-1 text-sm text-[var(--tkd-primary)]">
          <li><a href="/templates/surat-permohonan-ruangan.html" download className="underline">Surat permohonan penggunaan ruangan</a></li>
          <li><a href="/templates/surat-permohonan-inventaris.html" download className="underline">Surat permohonan inventaris</a></li>
          <li><a href="/templates/surat-undangan-makrab.html" download className="underline">Surat undangan makrab</a></li>
          <li><a href="/templates/berita-acara-serah-terima.html" download className="underline">Berita acara serah terima pengurus</a></li>
        </ul>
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
