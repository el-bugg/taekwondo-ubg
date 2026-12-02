import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export default async function SabukPage() {
  const session = await auth()
  const exams = await prisma.beltExam.findMany({
    where: { userId: session?.user?.id },
    orderBy: { tanggal: 'desc' }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Riwayat Sabuk & Kejuaraan</h1>
      <div className="card-surface overflow-hidden p-6 mb-8">
        <h2 className="font-semibold text-lg mb-4">Riwayat Ujian Sabuk</h2>
        {exams.length === 0 ? <p className="text-[var(--tkd-muted)]">Belum ada riwayat ujian.</p> : (
          <ul>
            {exams.map(e => (
              <li key={e.id} className="border-b py-3 flex justify-between items-center">
                <div>
                  <p className="font-medium">Ujian ke {e.keSabuk}</p>
                  <p className="text-sm text-[var(--tkd-muted)]">{new Date(e.tanggal).toLocaleDateString()}</p>
                </div>
                <span className={e.hasil === 'Lulus' ? 'text-[var(--tkd-gold-ink)] font-bold' : 'text-[var(--tkd-primary)] font-bold'}>{e.hasil}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      
      {/* Kejuaraan Placeholder */}
      <div className="card-surface overflow-hidden p-6">
        <h2 className="font-semibold text-lg mb-4">Riwayat Kejuaraan</h2>
        <p className="text-[var(--tkd-muted)]">Belum ada riwayat kejuaraan.</p>
      </div>
    </div>
  )
}