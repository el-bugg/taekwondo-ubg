import prisma from '@/lib/prisma'

export default async function PengumumanPage() {
  const list = await prisma.announcement.findMany({ orderBy: { tanggal: 'desc' } })
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengumuman Internal</h1>
      <div className="space-y-4">
        {list.length === 0 ? <p className="text-[var(--tkd-muted)]">Tidak ada pengumuman.</p> : list.map(p => (
          <div key={p.id} className="bg-[var(--tkd-surface)] p-6 rounded-xl shadow-sm border border-l-4 border-l-red-700">
            <h2 className="font-bold text-lg mb-1">{p.judul}</h2>
            <p className="text-xs text-[var(--tkd-muted)] mb-4">{new Date(p.tanggal).toLocaleDateString()}</p>
            <p className="text-[var(--tkd-ink)] whitespace-pre-wrap">{p.isi}</p>
          </div>
        ))}
      </div>
    </div>
  )
}