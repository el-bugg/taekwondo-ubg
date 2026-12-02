import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { uploadBuktiBayar } from '@/app/actions/anggota'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'

export default async function IuranPage() {
  const [sessionUser, settings] = await Promise.all([
    requireRole('ANGGOTA', 'PELATIH', 'ADMIN'),
    getSiteSettings(),
  ])
  const payments = await prisma.duesPayment.findMany({
    where: { userId: sessionUser.id },
    include: { period: true },
    orderBy: { period: { periode: 'desc' } }
  })
  const cashPolicy = siteSetting(settings, 'cash_policy')

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Iuran Kas</h1>
      {cashPolicy && (
        <div className="mb-6 rounded-xl border border-green-100 bg-green-50 p-5">
          <h2 className="font-bold text-gray-900">💰 Aturan kas dan laporan</h2>
          <p className="mt-2 text-sm text-gray-700 whitespace-pre-line">{cashPolicy}</p>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {payments.length === 0 ? (
          <p className="p-6 text-gray-500">Tidak ada tagihan iuran saat ini.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {payments.map(p => (
              <li key={p.id} className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">{p.period.periode}</p>
                  <p className="text-sm text-gray-500">Rp {p.period.nominal.toLocaleString('id-ID')}</p>
                  {p.buktiUrl && (
                    <a href={p.buktiUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 underline">
                      Lihat Bukti
                    </a>
                  )}
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <span className={`px-3 py-1 text-sm rounded-full font-medium ${p.status === 'LUNAS' ? 'bg-green-100 text-green-700' :
                      p.status === 'MENUNGGU' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                    }`}>
                    {p.status}
                  </span>
                  {(p.status === 'BELUM') && (
                    <form action={uploadBuktiBayar} encType="multipart/form-data">
                      <input type="hidden" name="paymentId" value={p.id} />
                      <div className="flex gap-2 items-center">
                        <input
                          type="file"
                          name="bukti"
                          accept=".jpg,.jpeg,.png,.pdf"
                          required
                          className="text-sm"
                        />
                        <button type="submit" className="px-3 py-1 bg-red-700 text-white text-sm rounded-md hover:bg-red-800 whitespace-nowrap">
                          Upload Bukti
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF. Maks 2MB.</p>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}