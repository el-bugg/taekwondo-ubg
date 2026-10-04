import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export default async function AbsensiPage() {
  const session = await auth()
  const attendances = await prisma.attendance.findMany({
    where: { userId: session?.user?.id },
    include: { session: true },
    orderBy: { waktuAbsen: 'desc' }
  })

  async function absenManual(formData: FormData) {
    'use server'
    const token = formData.get('token') as string
    const sess = await prisma.trainingSession.findFirst({ where: { qrToken: token } })
    if (sess) {
      const existing = await prisma.attendance.findFirst({ where: { sessionId: sess.id, userId: session?.user?.id } })
      if (!existing) {
        await prisma.attendance.create({
          data: { sessionId: sess.id, userId: session!.user!.id, metode: 'MANUAL' }
        })
      }
    }
    revalidatePath('/anggota/absensi')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Absensi Latihan</h1>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-md">
        <h2 className="font-semibold mb-2">Input Token Absensi (jika tidak bisa scan QR)</h2>
        <form action={absenManual} className="flex space-x-2">
          <input type="text" name="token" required className="flex-1 p-2 border rounded-md" placeholder="Masukkan Token" />
          <button type="submit" className="bg-red-700 text-white p-2 rounded-md hover:bg-red-800">Absen</button>
        </form>
      </div>

      <h2 className="text-xl font-bold mb-4">Riwayat Kehadiran</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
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
                <td className="px-5 py-4">{new Date(a.session.tanggal).toLocaleDateString()} - {a.session.lokasi}</td>
                <td className="px-5 py-4">{a.waktuAbsen.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4">{a.metode}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}