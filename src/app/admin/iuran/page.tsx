import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { verifyDuesPayment, rejectDuesPayment } from '@/app/actions/admin'
import { revalidatePath } from 'next/cache'

export default async function AdminIuranPage() {
  await requireRole('ADMIN')
  const payments = await prisma.duesPayment.findMany({
    include: { user: true, period: true },
    orderBy: { period: { periode: 'desc' } }
  })

  async function buatPeriode(formData: FormData) {
    'use server'
    await requireRole('ADMIN')
    const periode = formData.get('periode') as string
    const nominal = Number(formData.get('nominal'))
    const newPeriod = await prisma.duesPeriod.create({ data: { periode, nominal } })
    const anggotas = await prisma.user.findMany({ where: { role: 'ANGGOTA', isActive: true } })
    for (const a of anggotas) {
      await prisma.duesPayment.create({ data: { userId: a.id, periodId: newPeriod.id, status: 'BELUM' } })
    }
    revalidatePath('/admin/iuran')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Iuran</h1>
      <form action={buatPeriode} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-md space-y-4">
        <h2 className="font-semibold">Buat Periode Tagihan Baru</h2>
        <input type="text" name="periode" required placeholder="Periode (Misal: Oktober 2026)" className="w-full p-2 border rounded-md" />
        <input type="number" name="nominal" required defaultValue={20000} placeholder="Nominal (Misal: 20000)" className="w-full p-2 border rounded-md" />
        <button type="submit" className="w-full bg-red-700 text-white p-2 rounded-md hover:bg-red-800">Buat Tagihan Semua Anggota</button>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Periode</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Anggota</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Bukti</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {payments.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-5 py-4 text-sm font-medium">{p.period.periode}</td>
                <td className="px-5 py-4 text-sm">{p.user.nama}</td>
                <td className="px-5 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${p.status === 'LUNAS' ? 'bg-green-100 text-green-700' :
                    p.status === 'MENUNGGU' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{p.status}</span>
                </td>
                <td className="px-5 py-4 text-sm">
                  {p.buktiUrl ? (
                    <a href={p.buktiUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                      Lihat Bukti
                    </a>
                  ) : '-'}
                </td>
                <td className="px-5 py-4">
                  {p.status === 'MENUNGGU' && (
                    <div className="flex gap-2">
                      <form action={async () => { 'use server'; await verifyDuesPayment(p.id) }}>
                        <button type="submit" className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700">Verifikasi</button>
                      </form>
                      <form action={async () => { 'use server'; await rejectDuesPayment(p.id) }}>
                        <button type="submit" className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700">Tolak</button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}