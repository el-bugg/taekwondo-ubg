import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export default async function KelolaIuran() {
  const periods = await prisma.duesPeriod.findMany({
    include: { payments: { include: { user: true } } },
    orderBy: { periode: 'desc' },
  })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Iuran</h1>
          <p className="text-gray-500 mt-1">Manajemen periode iuran dan status pembayaran anggota.</p>
        </div>
      </div>

      {periods.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">
          <p className="text-3xl mb-2">💰</p>
          <p>Belum ada periode iuran dibuat.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {periods.map((period) => {
            const lunas = period.payments.filter(p => p.status === 'LUNAS').length
            const menunggu = period.payments.filter(p => p.status === 'MENUNGGU').length
            const belum = period.payments.filter(p => p.status === 'BELUM').length
            return (
              <div key={period.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-gray-900">{period.periode}</h2>
                    <p className="text-sm text-gray-500">Nominal: Rp {period.nominal.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="flex space-x-3 text-sm">
                    <span className="text-green-700 bg-green-100 px-3 py-1 rounded-full">{lunas} Lunas</span>
                    <span className="text-yellow-700 bg-yellow-100 px-3 py-1 rounded-full">{menunggu} Menunggu</span>
                    <span className="text-red-700 bg-red-100 px-3 py-1 rounded-full">{belum} Belum</span>
                  </div>
                </div>
                <table className="min-w-full divide-y divide-gray-50">
                  <thead className="bg-white">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500">Anggota</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {period.payments.map((pay) => (
                      <tr key={pay.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-sm text-gray-900">{pay.user.nama}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            pay.status === 'LUNAS' ? 'bg-green-100 text-green-700' :
                            pay.status === 'MENUNGGU' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>{pay.status}</span>
                        </td>
                        <td className="px-5 py-3">
                          {pay.status === 'MENUNGGU' && (
                            <button className="text-xs text-[#8B0000] hover:underline">Verifikasi Bukti</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
