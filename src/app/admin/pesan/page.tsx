import prisma from '@/lib/prisma'




export default async function PesanMasuk() {
  const pesan = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Pesan Masuk</h1>
        <p className="text-[var(--tkd-muted)] mt-1">Pesan dari formulir kontak di halaman publik.</p>
      </div>

      <div className="space-y-4">
        {pesan.length === 0 ? (
          <div className="card-surface p-10 text-center text-[var(--tkd-muted)]">Belum ada pesan masuk.</div>
        ) : (
          pesan.map((p) => (
            <div key={p.id} className={`bg-[var(--tkd-surface)] rounded-xl shadow-sm border p-5 ${!p.sudahDibaca ? 'border-l-4 border-l-[var(--tkd-primary)]' : 'border-[var(--tkd-line)]'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="font-semibold text-[var(--tkd-ink)]">{p.nama}</p>
                    {!p.sudahDibaca && <span className="text-xs chip chip-maroon px-2 py-0.5 rounded-full">Baru</span>}
                  </div>
                  <p className="text-sm text-[var(--tkd-muted)]">{p.email}</p>
                  <p className="text-xs text-[#A99A8E] mt-0.5">{p.createdAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
              <p className="mt-3 text-[var(--tkd-muted)] text-sm leading-relaxed bg-[var(--tkd-bg)] rounded-lg p-3">{p.pesan}</p>
              <a href={`mailto:${p.email}`} className="mt-3 inline-block text-xs text-[var(--tkd-primary)] hover:underline font-medium">Balas via Email →</a>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
