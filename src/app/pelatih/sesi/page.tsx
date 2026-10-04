import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function Page() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sesi Latihan & Absensi QR</h1>
        <p className="text-gray-500 mt-1">Halaman sesi latihan & absensi qr untuk pelatih.</p>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <p className="text-gray-500">Fitur ini sedang dalam pengembangan.</p>
      </div>
    </div>
  )
}
