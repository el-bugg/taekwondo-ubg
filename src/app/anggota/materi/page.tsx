import prisma from '@/lib/prisma'

export default async function MateriPage() {
  const materi = await prisma.material.findMany()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Materi Latihan</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {materi.map(m => (
          <a key={m.id} href={m.url} target="_blank" className="bg-[var(--tkd-surface)] p-6 rounded-xl shadow-sm border border-[var(--tkd-line)] hover:border-[var(--tkd-gold)] transition block">
            <h2 className="font-bold mb-2">{m.judul}</h2>
            <p className="text-sm text-[var(--tkd-muted)] mb-2">Kategori: {m.kategori}</p>
            <span className="inline-block chip chip-maroon px-2 py-1 text-xs rounded-full">{m.tipe}</span>
          </a>
        ))}
      </div>
    </div>
  )
}