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
        <div className="mb-6 card-surface border-[var(--tkd-gold-light)] p-5">
          <h2 className="font-bold text-[var(--tkd-ink)]">Aturan kas dan laporan</h2>
          <p className="mt-2 text-sm text-[var(--tkd-ink)] whitespace-pre-line">{cashPolicy}</p>
        </div>
      )}
      <div className="card-surface overflow-hidden">
        {payments.length === 0 ? (
          <p className="p-6 text-[var(--tkd-muted)]">Tidak ada tagihan iuran saat ini.</p>
        ) : (
          <ul className="divide-y divide-[var(--tkd-line)]">
            {payments.map(p => (
              <li key={p.id} className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">{p.period.periode}</p>
                  <p className="text-sm text-[var(--tkd-muted)]">Rp {p.period.nominal.toLocaleString('id-ID')}</p>
                  {p.buktiUrl && (
                    <a href={p.buktiUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--tkd-primary)] underline">
                      Lihat Bukti
                    </a>
                  )}
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <span className={`px-3 py-1 text-sm rounded-full font-medium ${p.status === 'LUNAS' ? 'chip chip-gold' :
                      p.status === 'MENUNGGU' ? 'chip chip-gold' :
                        'chip chip-maroon'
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
                        <button type="submit" className="btn-primary btn-sm whitespace-nowrap">
                          Upload Bukti
                        </button>
                      </div>
                      <p className="text-xs text-[var(--tkd-muted)] mt-1">JPG, PNG, PDF. Maks 2MB.</p>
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