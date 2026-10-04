import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { revalidatePath } from 'next/cache'
import QRImageDisplay from '@/components/QRImageDisplay'

export default async function SesiPage() {
  const sessionUser = await requireRole('ADMIN', 'PELATIH')

  const sessions = await prisma.trainingSession.findMany({
    orderBy: { tanggal: 'desc' },
    include: { _count: { select: { attendances: true } } }
  })

  async function createSesi(formData: FormData) {
    'use server'
    await requireRole('ADMIN', 'PELATIH')
    const tanggal = formData.get('tanggal') as string
    const lokasi = formData.get('lokasi') as string
    const qrToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

    await prisma.trainingSession.create({
      data: {
        tanggal: new Date(tanggal),
        lokasi,
        qrToken,
        expiresAt: new Date(new Date(tanggal).getTime() + 4 * 60 * 60 * 1000),
        createdBy: sessionUser.id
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
            <label className="block text-sm font-medium text-gray-700">Tanggal &amp; Waktu</label>
            <input type="datetime-local" name="tanggal" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Lokasi</label>
            <input type="text" name="lokasi" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <button type="submit" className="w-full bg-red-700 text-white p-2 rounded-md hover:bg-red-800">Buat Sesi &amp; Generate QR</button>
        </div>
      </form>

      <div className="space-y-4">
        {sessions.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <p className="font-semibold text-lg">{new Date(s.tanggal).toLocaleString('id-ID')}</p>
                <p className="text-gray-600">{s.lokasi}</p>
                <p className="text-sm text-gray-500 mt-1">Kehadiran: <span className="font-semibold text-red-700">{s._count.attendances} orang</span></p>
                {s.expiresAt && (
                  <p className="text-sm text-gray-500">Berakhir: {new Date(s.expiresAt).toLocaleString('id-ID')}</p>
                )}
                {s.qrToken && (
                  <p className="text-xs text-gray-400 mt-1 font-mono">Token: {s.qrToken}</p>
                )}
              </div>
              {s.qrToken && (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-gray-600">QR Code Absensi</p>
                  <QRImageDisplay token={s.qrToken} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}