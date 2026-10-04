import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export default async function AnggotaDashboard() {
  const session = await auth()
  const userId = session?.user?.id

  const [profile, kehadiranBulanIni, iuranBelum] = await Promise.all([
    prisma.memberProfile.findUnique({ where: { userId } }),
    prisma.attendance.count({
      where: {
        userId,
        waktuAbsen: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      }
    }),
    prisma.duesPayment.count({ where: { userId, status: { not: 'LUNAS' } } })
  ])

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard Anggota</h1>
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold mb-6">Selamat datang, {session?.user?.name}!</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
            <h3 className="font-medium text-blue-800">Sabuk Saat Ini</h3>
            <p className="text-2xl font-bold text-blue-600 mt-2">{profile?.sabukSaatIni || 'Putih'}</p>
          </div>
          <div className="bg-green-50 border border-green-100 p-4 rounded-lg">
            <h3 className="font-medium text-green-800">Kehadiran (Bulan Ini)</h3>
            <p className="text-2xl font-bold text-green-600 mt-2">{kehadiranBulanIni} sesi</p>
          </div>
          <div className={`border p-4 rounded-lg ${iuranBelum > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
            <h3 className={`font-medium ${iuranBelum > 0 ? 'text-red-800' : 'text-green-800'}`}>Status Iuran</h3>
            <p className={`text-2xl font-bold mt-2 ${iuranBelum > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {iuranBelum > 0 ? `${iuranBelum} belum lunas` : 'Lunas ✓'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
