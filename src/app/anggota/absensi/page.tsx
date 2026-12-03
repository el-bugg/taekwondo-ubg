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
        <div className="card-surface overflow-x-auto">
          {attendances.length === 0 ? (
            <p className="p-6 text-[var(--tkd-muted)]">Belum ada riwayat kehadiran.</p>
          ) : (
            <table className="table-tkd">
              <thead className="bg-[var(--tkd-bg)]">
                <tr>
                  <th className="">Sesi</th>
                  <th className="">Waktu Absen</th>
                  <th className="">Metode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tkd-line)]">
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