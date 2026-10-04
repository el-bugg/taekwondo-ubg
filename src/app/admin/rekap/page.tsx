import Link from 'next/link'

export default function Rekap() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Rekap & Ekspor Data</h1>
        <p className="text-gray-500 mt-1">Unduh rekap absensi dan iuran dalam format Excel.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="text-3xl mb-3">📊</div>
          <h2 className="font-bold text-gray-900 mb-2">Rekap Absensi</h2>
          <p className="text-sm text-gray-500 mb-4">Unduh data kehadiran seluruh anggota per bulan dalam format Excel.</p>
          <a
            href="/api/admin/rekap/absensi"
            className="inline-block bg-[#8B0000] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-900 transition-colors"
          >
            ⬇ Unduh Excel Absensi
          </a>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="text-3xl mb-3">💰</div>
          <h2 className="font-bold text-gray-900 mb-2">Rekap Iuran</h2>
          <p className="text-sm text-gray-500 mb-4">Unduh data pembayaran iuran seluruh anggota dalam format Excel.</p>
          <a
            href="/api/admin/rekap/iuran"
            className="inline-block bg-[#8B0000] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-900 transition-colors"
          >
            ⬇ Unduh Excel Iuran
          </a>
        </div>
      </div>
    </div>
  )
}
