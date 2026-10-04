import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import AbsensiScanner from '@/components/AbsensiScanner'

export default async function AbsensiPage() {
  const sessionUser = await requireRole('ANGGOTA', 'PELATIH', 'ADMIN')
  const attendances = await prisma.attendance.findMany({
    where: { userId: sessionUser.id },
    include: { session: true },
    orderBy: { waktuAbsen: 'desc' }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Absensi Latihan</h1>

      <AbsensiScanner />

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Riwayat Kehadiran</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {attendances.length === 0 ? (
            <p className="p-6 text-gray-500">Belum ada riwayat kehadiran.</p>
          ) : (
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sesi</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Waktu Absen</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Metode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {attendances.map(a => (
                  <tr key={a.id}>
                    <td className="px-5 py-4">{new Date(a.session.tanggal).toLocaleDateString('id-ID')} - {a.session.lokasi}</td>
                    <td className="px-5 py-4">{a.waktuAbsen.toLocaleString('id-ID')}</td>
                    <td className="px-5 py-4">{a.metode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}