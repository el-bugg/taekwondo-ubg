import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export default async function PelatihDashboard() {
  const session = await auth()
  const [totalSesi, totalAnggota] = await Promise.all([
    prisma.trainingSession.count(),
    prisma.user.count({ where: { role: 'ANGGOTA', isActive: true } }),
  ])

  const latestSessions = await prisma.trainingSession.findMany({
    orderBy: { tanggal: 'desc' },
    take: 5,
    include: { _count: { select: { attendances: true } } }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Pelatih</h1>
      <p className="text-gray-500 mb-8">Selamat datang, {session?.user?.name}!</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
          <p className="text-sm font-medium text-blue-700">Total Sesi Latihan</p>
          <p className="text-3xl font-extrabold text-blue-800 mt-2">{totalSesi}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <p className="text-sm font-medium text-green-700">Anggota Aktif</p>
          <p className="text-3xl font-extrabold text-green-800 mt-2">{totalAnggota}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Sesi Latihan Terbaru</h2>
        </div>
        {latestSessions.length === 0 ? (
          <div className="p-8 text-center text-gray-400">Belum ada sesi latihan. Buat di menu Sesi Latihan.</div>
        ) : (
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Tanggal</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Lokasi</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {latestSessions.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm">{new Date(s.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                  <td className="px-5 py-4 text-sm">{s.lokasi}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-blue-700">{s._count.attendances} orang</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
