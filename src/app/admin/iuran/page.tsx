import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'

export default async function AdminIuranPage() {
  const session = await auth()
  const periodes = await prisma.duesPeriod.findMany({ include: { payments: true } })
  const payments = await prisma.duesPayment.findMany({ include: { user: true, period: true } })

  async function verifikasi(formData: FormData) {
    'use server'
    const id = formData.get('id') as string
    await prisma.duesPayment.update({
      where: { id },
      data: { status: 'LUNAS', diverifikasiOleh: session?.user?.name || 'Admin' }
    })
    revalidatePath('/admin/iuran')
  }

  async function buatPeriode(formData: FormData) {
    'use server'
    const periode = formData.get('periode') as string
    const nominal = Number(formData.get('nominal'))
    
    const newPeriod = await prisma.duesPeriod.create({
      data: { periode, nominal }
    })
    
    // Auto tagih semua anggota aktif
    const anggotas = await prisma.user.findMany({ where: { role: 'ANGGOTA', isActive: true } })
    for (const a of anggotas) {
      await prisma.duesPayment.create({
        data: { userId: a.id, periodId: newPeriod.id, status: 'BELUM' }
      })
    }
    revalidatePath('/admin/iuran')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Iuran</h1>
      <form action={buatPeriode} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-md space-y-4">
        <h2 className="font-semibold">Buat Periode Tagihan Baru</h2>
        <input type="text" name="periode" required placeholder="Bulan (Misal: Oktober 2026)" className="w-full p-2 border rounded-md" />
        <input type="number" name="nominal" required placeholder="Nominal (Misal: 50000)" className="w-full p-2 border rounded-md" />
        <button type="submit" className="w-full bg-red-700 text-white p-2 rounded-md hover:bg-red-800">Buat Tagihan Semua Anggota</button>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Periode</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Anggota</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {payments.map(p => (
              <tr key={p.id}>
                <td className="px-5 py-4 text-sm font-medium">{p.period.periode}</td>
                <td className="px-5 py-4 text-sm">{p.user.nama}</td>
                <td className="px-5 py-4 text-sm font-bold">{p.status}</td>
                <td className="px-5 py-4 text-sm">
                  {p.status !== 'LUNAS' && (
                    <form action={verifikasi}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700">Set Lunas</button>
                    </form>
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