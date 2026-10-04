import prisma from '@/lib/prisma'

export default async function LogAktivitasPage() {
  const logs = await prisma.activityLog.findMany({
    include: { user: true },
    orderBy: { waktu: 'desc' },
    take: 100
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Log Aktivitas Sistem</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Waktu</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Pengguna</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-5 py-4 text-sm text-gray-500">{log.waktu.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4 text-sm font-medium">{log.user?.nama || 'Sistem'}</td>
                <td className="px-5 py-4 text-sm font-semibold">{log.aksi}</td>
                <td className="px-5 py-4 text-sm text-gray-500">{log.detail || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}