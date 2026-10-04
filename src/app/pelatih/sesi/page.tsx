import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export default async function SesiPage() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'PELATIH') return <p>Akses ditolak</p>

  const sessions = await prisma.trainingSession.findMany({
    orderBy: { tanggal: 'desc' },
    include: { _count: { select: { attendances: true } } }
  })

  async function createSesi(formData: FormData) {
    'use server'
    const tanggal = formData.get('tanggal') as string
    const lokasi = formData.get('lokasi') as string
    const qrToken = Math.random().toString(36).substring(2, 15)
    
    await prisma.trainingSession.create({
      data: {
        tanggal: new Date(tanggal),
        lokasi,
        qrToken,
        expiresAt: new Date(new Date(tanggal).getTime() + 4 * 60 * 60 * 1000), // 4 hours later
        createdBy: session?.user?.id
      }
    })
    revalidatePath('/pelatih/sesi')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Sesi Latihan</h1>
      
      <form action={createSesi} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-md">
        <h2 className="font-semibold mb-4">Buat Sesi Baru</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tanggal & Waktu</label>
            <input type="datetime-local" name="tanggal" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Lokasi</label>
            <input type="text" name="lokasi" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <button type="submit" className="w-full bg-red-700 text-white p-2 rounded-md hover:bg-red-800">Buat Sesi</button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Tanggal</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Lokasi</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Kehadiran</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sessions.map(s => (
              <tr key={s.id}>
                <td className="px-5 py-4">{new Date(s.tanggal).toLocaleString('id-ID')}</td>
                <td className="px-5 py-4">{s.lokasi}</td>
                <td className="px-5 py-4">{s._count.attendances} orang</td>
                <td className="px-5 py-4 text-red-600 font-semibold cursor-pointer">
                  Lihat QR
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}