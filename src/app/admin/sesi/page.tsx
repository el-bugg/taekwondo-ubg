import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { revalidatePath } from 'next/cache'
import QRImageDisplay from '@/components/QRImageDisplay'

export default async function SesiPage() {
  const sessionUser = await requireRole('ADMIN')

  const sessions = await prisma.trainingSession.findMany({
    orderBy: { tanggal: 'desc' },
    include: { _count: { select: { attendances: true } } }
  })

  async function createSesi(formData: FormData) {
    'use server'
    await requireRole('ADMIN')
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

      <form action={createSesi} className="card-surface p-6 mb-8 max-w-md">
        <h2 className="font-semibold mb-4">Buat Sesi Baru</h2>
        <div className="space-y-4">
          <div>
            <label className="label-tkd">Tanggal &amp; Waktu</label>
            <input type="datetime-local" name="tanggal" required className="input-tkd mt-1" />
          </div>
          <div>
            <label className="label-tkd">Lokasi</label>
            <input type="text" name="lokasi" required className="input-tkd mt-1" />
          </div>
          <button type="submit" className="btn-primary w-full !py-2.5 text-sm">Buat Sesi &amp; Generate QR</button>
        </div>
      </form>

      <div className="space-y-4">
        {sessions.map(s => (
          <div key={s.id} className="card-surface p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <p className="font-semibold text-lg">{new Date(s.tanggal).toLocaleString('id-ID')}</p>
                <p className="text-[var(--tkd-muted)]">{s.lokasi}</p>
                <p className="text-sm text-[var(--tkd-muted)] mt-1">Kehadiran: <span className="font-semibold text-[var(--tkd-primary)]">{s._count.attendances} orang</span></p>
                {s.expiresAt && (
                  <p className="text-sm text-[var(--tkd-muted)]">Berakhir: {new Date(s.expiresAt).toLocaleString('id-ID')}</p>
                )}
                {s.qrToken && (
                  <p className="text-xs text-[var(--tkd-muted)] mt-1 font-mono">Token: {s.qrToken}</p>
                )}
              </div>
              {s.qrToken && (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-[var(--tkd-muted)]">QR Code Absensi</p>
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
