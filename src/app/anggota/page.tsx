import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { Award, CalendarCheck, Wallet } from 'lucide-react'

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
      <div className="mb-6">
        <p className="eyebrow">Area Anggota</p>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--tkd-ink)]">Dashboard Anggota</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Selamat datang kembali, {session?.user?.name}.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="card-surface p-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
            <Award className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-medium text-[var(--tkd-muted)]">Sabuk Saat Ini</h3>
          <p className="mt-1 text-2xl font-bold text-[var(--tkd-ink)]">{profile?.sabukSaatIni || 'Putih'}</p>
        </div>

        <div className="card-surface p-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[rgba(231,206,156,0.35)] text-[var(--tkd-gold-ink)]">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-medium text-[var(--tkd-muted)]">Kehadiran (Bulan Ini)</h3>
          <p className="mt-1 text-2xl font-bold text-[var(--tkd-ink)]">{kehadiranBulanIni} sesi</p>
        </div>

        <div className="card-surface p-5">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${iuranBelum > 0 ? 'bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]' : 'bg-[rgba(231,206,156,0.35)] text-[var(--tkd-gold-ink)]'}`}>
            <Wallet className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-medium text-[var(--tkd-muted)]">Status Iuran</h3>
          <p className={`mt-1 text-2xl font-bold ${iuranBelum > 0 ? 'text-[var(--tkd-primary)]' : 'text-[var(--tkd-gold-ink)]'}`}>
            {iuranBelum > 0 ? `${iuranBelum} belum lunas` : 'Lunas'}
          </p>
        </div>
      </div>
    </div>
  )
}
