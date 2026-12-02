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
      <form action={buatPeriode} className="card-surface p-6 mb-8 max-w-md space-y-4">
        <h2 className="font-semibold">Buat Periode Tagihan Baru</h2>
        <input type="text" name="periode" required placeholder="Periode (Misal: Oktober 2026)" className="input-tkd" />
        <input type="number" name="nominal" required defaultValue={20000} placeholder="Nominal (Misal: 20000)" className="input-tkd" />
        <button type="submit" className="btn-primary w-full !py-2.5 text-sm">Buat Tagihan Semua Anggota</button>
      </form>

      <div className="card-surface overflow-x-auto">
        <table className="table-tkd">
          <thead className="bg-[var(--tkd-bg)]">
            <tr>
              <th className="">Periode</th>
              <th className="">Anggota</th>
              <th className="">Status</th>
              <th className="">Bukti</th>
              <th className="">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--tkd-line)]">
            {payments.map(p => (
              <tr key={p.id} className="">
                <td className="px-5 py-4 text-sm font-medium">{p.period.periode}</td>
                <td className="px-5 py-4 text-sm">{p.user.nama}</td>
                <td className="px-5 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${p.status === 'LUNAS' ? 'chip chip-gold' :
                    p.status === 'MENUNGGU' ? 'chip chip-gold' :
                      'chip chip-maroon'
                    }`}>{p.status}</span>
                </td>
                <td className="px-5 py-4 text-sm">
                  {p.buktiUrl ? (
                    <a href={p.buktiUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--tkd-primary)] underline">
                      Lihat Bukti
                    </a>
                  ) : '-'}
                </td>
                <td className="px-5 py-4">
                  {p.status === 'MENUNGGU' && (
                    <div className="flex gap-2">
                      <form action={async () => { 'use server'; await verifyDuesPayment(p.id) }}>
                        <button type="submit" className="btn-primary !px-3 !py-1.5 !text-xs">Verifikasi</button>
                      </form>
                      <form action={async () => { 'use server'; await rejectDuesPayment(p.id) }}>
                        <button type="submit" className="btn-outline !px-3 !py-1.5 !text-xs">Tolak</button>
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