import prisma from '@/lib/prisma'

export default async function RekapPage() {
  const [totalAnggota, totalSesi, totalLunas] = await Promise.all([
    prisma.user.count({ where: { role: 'ANGGOTA' } }),
    prisma.trainingSession.count(),
    prisma.duesPayment.count({ where: { status: 'LUNAS' } })
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Rekap & Ekspor Data</h1>
      <p className="text-gray-500 mb-8">Unduh data dalam format Excel untuk pelaporan.</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
          <p className="text-sm font-medium text-blue-700">Total Anggota</p>
          <p className="text-3xl font-extrabold text-blue-800 mt-2">{totalAnggota}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <p className="text-sm font-medium text-green-700">Total Sesi Latihan</p>
          <p className="text-3xl font-extrabold text-green-800 mt-2">{totalSesi}</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
          <p className="text-sm font-medium text-yellow-700">Pembayaran Lunas</p>
          <p className="text-3xl font-extrabold text-yellow-800 mt-2">{totalLunas}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4 text-lg">Ekspor Data Absensi</h2>
          <p className="text-gray-500 text-sm mb-4">Unduh rekapitulasi kehadiran seluruh anggota dalam format Excel.</p>
          <a href="/api/admin/rekap/absensi" target="_blank" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium inline-block">Download Excel Absensi</a>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4 text-lg">Ekspor Data Iuran</h2>
          <p className="text-gray-500 text-sm mb-4">Unduh laporan pembayaran iuran kas anggota dalam format Excel.</p>
          <a href="/api/admin/rekap/iuran" target="_blank" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium inline-block">Download Excel Iuran</a>
        </div>
      </div>
    </div>
  )
}