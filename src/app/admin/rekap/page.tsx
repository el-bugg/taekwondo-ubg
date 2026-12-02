import prisma from '@/lib/prisma'
import { Download } from 'lucide-react'

export default async function RekapPage() {
  const [totalAnggota, totalSesi, totalLunas] = await Promise.all([
    prisma.user.count({ where: { role: 'ANGGOTA' } }),
    prisma.trainingSession.count(),
    prisma.duesPayment.count({ where: { status: 'LUNAS' } })
  ])

  const stats = [
    { label: 'Total Anggota', value: totalAnggota, tone: 'text-[var(--tkd-primary)]' },
    { label: 'Total Sesi Latihan', value: totalSesi, tone: 'text-[var(--tkd-gold-ink)]' },
    { label: 'Pembayaran Lunas', value: totalLunas, tone: 'text-[var(--tkd-primary)]' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-semibold text-[var(--tkd-ink)] mb-2">Rekap & Ekspor Data</h1>
      <p className="text-[var(--tkd-muted)] mb-8">Unduh data dalam format Excel untuk pelaporan.</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <p className="text-sm font-medium text-[var(--tkd-muted)]">{s.label}</p>
            <p className={`text-3xl font-extrabold mt-2 ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="font-semibold mb-4 text-lg text-[var(--tkd-ink)]">Ekspor Data Absensi</h2>
          <p className="text-[var(--tkd-muted)] text-sm mb-4">Unduh rekapitulasi kehadiran seluruh anggota dalam format Excel.</p>
          <a href="/api/admin/rekap/absensi" target="_blank" className="btn-primary btn-sm">
            <Download className="h-4 w-4" /> Download Excel Absensi
          </a>
        </div>
        <div className="card-surface p-6">
          <h2 className="font-semibold mb-4 text-lg text-[var(--tkd-ink)]">Ekspor Data Iuran</h2>
          <p className="text-[var(--tkd-muted)] text-sm mb-4">Unduh laporan pembayaran iuran kas anggota dalam format Excel.</p>
          <a href="/api/admin/rekap/iuran" target="_blank" className="btn-primary btn-sm">
            <Download className="h-4 w-4" /> Download Excel Iuran
          </a>
        </div>
      </div>
    </div>
  )
}
