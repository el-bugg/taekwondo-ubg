import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'

export default async function IuranPage() {
  const session = await auth()
  const payments = await prisma.duesPayment.findMany({
    where: { userId: session?.user?.id },
    include: { period: true }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Iuran Kas</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6">
        {payments.length === 0 ? <p className="text-gray-500">Tidak ada tagihan iuran saat ini.</p> : (
          <ul>
            {payments.map(p => (
              <li key={p.id} className="border-b py-3 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{p.period.periode}</p>
                  <p className="text-sm text-gray-500">Rp {p.period.nominal.toLocaleString()}</p>
                </div>
                <div>
                  <span className={`px-3 py-1 text-sm rounded-full ${p.status === 'LUNAS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}