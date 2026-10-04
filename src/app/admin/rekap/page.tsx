import prisma from '@/lib/prisma'

export default async function RekapPage() {
  const anggota = await prisma.user.count({ where: { role: 'ANGGOTA' } })
  const sesi = await prisma.trainingSession.count()
  const totalIuran = await prisma.duesPayment.aggregate({
    where: { status: 'LUNAS' },
    _count: { id: true }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Rekap & Ekspor Data</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4 text-lg">Ekspor Data Absensi</h2>
          <p className="text-gray-500 text-sm mb-4">Unduh rekapitulasi kehadiran seluruh anggota dalam format Excel.</p>
          <a href="/api/admin/rekap/absensi" target="_blank" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium inline-block">Download Excel</a>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4 text-lg">Ekspor Data Iuran</h2>
          <p className="text-gray-500 text-sm mb-4">Unduh laporan pembayaran iuran kas anggota dalam format Excel.</p>
          <a href="/api/admin/rekap/iuran" target="_blank" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium inline-block">Download Excel</a>
        </div>
      </div>
    </div>
  )
}