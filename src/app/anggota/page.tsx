import { auth } from "@/lib/auth"

export default async function AnggotaDashboard() {
  const session = await auth()

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard Anggota</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Selamat datang, {session?.user?.name}!</h2>
        <p className="text-gray-600">Gunakan menu di samping untuk menavigasi area anggota.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
            <h3 className="font-medium text-blue-800">Sabuk Saat Ini</h3>
            <p className="text-2xl font-bold text-blue-600 mt-2">Putih</p>
          </div>
          <div className="bg-green-50 border border-green-100 p-4 rounded-lg">
            <h3 className="font-medium text-green-800">Kehadiran (Bulan Ini)</h3>
            <p className="text-2xl font-bold text-green-600 mt-2">0%</p>
          </div>
          <div className="bg-red-50 border border-red-100 p-4 rounded-lg">
            <h3 className="font-medium text-red-800">Status Iuran</h3>
            <p className="text-2xl font-bold text-red-600 mt-2">Belum Bayar</p>
          </div>
        </div>
      </div>
    </div>
  )
}
