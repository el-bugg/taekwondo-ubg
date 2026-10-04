import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export default async function KelolaAnggota() {
  const anggota = await prisma.user.findMany({
    where: { role: 'ANGGOTA' },
    include: { profile: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Anggota</h1>
          <p className="text-gray-500 mt-1">Daftar seluruh anggota UKM Taekwondo UBG.</p>
        </div>
        <span className="bg-blue-100 text-blue-700 text-sm font-semibold px-3 py-1 rounded-full">{anggota.length} Anggota</span>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nama</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">NIM</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Fakultas</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sabuk</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {anggota.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-400">Belum ada anggota terdaftar.</td>
              </tr>
            ) : (
              anggota.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-medium text-gray-900">{a.nama}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{a.nim ?? '-'}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{a.profile?.fakultas ?? '-'}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{a.profile?.sabukSaatIni ?? '-'}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${a.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {a.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
