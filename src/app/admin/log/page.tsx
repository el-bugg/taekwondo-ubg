import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'

export default async function LogAktivitasPage() {
  await requireRole('ADMIN')
  const logs = await prisma.activityLog.findMany({
    include: { user: true },
    orderBy: { waktu: 'desc' },
    take: 200
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Log Aktivitas Sistem</h1>
      <div className="card-surface overflow-x-auto">
        <table className="table-tkd">
          <thead className="bg-[var(--tkd-bg)]">
            <tr>
              <th className="">Waktu</th>
              <th className="">Pengguna</th>
              <th className="">Aksi</th>
              <th className="">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--tkd-line)]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[var(--tkd-muted)]">Belum ada log aktivitas.</td>
              </tr>
            ) : logs.map(log => (
              <tr key={log.id} className="">
                <td className="px-5 py-4 text-sm text-[var(--tkd-muted)] whitespace-nowrap">{log.waktu.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4 text-sm font-medium">{log.user?.nama || 'Sistem'}</td>
                <td className="px-5 py-4 text-sm font-semibold text-[var(--tkd-primary)]">{log.aksi}</td>
                <td className="px-5 py-4 text-sm text-[var(--tkd-muted)]">{log.detail || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}