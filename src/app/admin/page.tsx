import prisma from '@/lib/prisma'

import { auth } from "@/lib/auth"
import Link from "next/link"
import { Users, ClipboardList, Mail, Wallet, ArrowRight } from 'lucide-react'

const statStyles = [
  { icon: Users, tone: 'bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]' },
  { icon: ClipboardList, tone: 'bg-[rgba(231,206,156,0.35)] text-[var(--tkd-gold-ink)]' },
  { icon: Mail, tone: 'bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]' },
  { icon: Wallet, tone: 'bg-[rgba(231,206,156,0.35)] text-[var(--tkd-gold-ink)]' },
]

export default async function AdminDashboard() {
  const session = await auth()
  const [totalAnggota, pendaftarBaru, totalPesan, registrasiPending, pembayaranLunas] = await Promise.all([
    prisma.user.count({ where: { role: 'ANGGOTA', isActive: true } }),
    prisma.registration.count({ where: { status: 'PENDING' } }),
    prisma.contactMessage.count({ where: { sudahDibaca: false } }),
    prisma.registration.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.duesPayment.findMany({ where: { status: 'LUNAS' }, include: { period: { select: { nominal: true } } } }),
  ])
  const totalIuran = pembayaranLunas.reduce((total, payment) => total + payment.period.nominal, 0)

  const stats = [
    { label: 'Anggota Aktif', value: totalAnggota, href: '/admin/anggota' },
    { label: 'Pendaftaran Baru', value: pendaftarBaru, href: '/admin/pendaftaran' },
    { label: 'Pesan Belum Dibaca', value: totalPesan, href: '/admin/pesan' },
    { label: 'Total Iuran', value: `Rp ${totalIuran.toLocaleString('id-ID')}`, href: '/admin/iuran' },
  ]

  return (
    <div>
      <div className="mb-8">
        <p className="eyebrow">Panel Admin</p>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--tkd-ink)]">Selamat datang, {session?.user?.name}</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Berikut ringkasan kondisi Taekwondo UBG saat ini.</p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const { icon: Icon, tone } = statStyles[i]
          return (
            <Link key={s.label} href={s.href} className="card-surface card-hover flex items-center gap-4 p-5">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--tkd-muted)]">{s.label}</p>
                <p className="mt-0.5 truncate text-xl font-bold text-[var(--tkd-ink)]">{s.value}</p>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--tkd-line)] p-5">
          <h2 className="font-semibold text-[var(--tkd-ink)]">Pendaftaran Terbaru</h2>
          <Link href="/admin/pendaftaran" className="inline-flex items-center gap-1 text-sm font-medium text-[var(--tkd-primary)] hover:underline">
            Lihat semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {registrasiPending.length === 0 ? (
          <div className="p-8 text-center text-[var(--tkd-muted)]">Tidak ada pendaftaran baru.</div>
        ) : (
          <div className="divide-y divide-[var(--tkd-line)]">
            {registrasiPending.map((reg) => (
              <div key={reg.id} className="flex items-center justify-between px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--tkd-ink)]">{reg.nama}</p>
                  <p className="truncate text-xs text-[var(--tkd-muted)]">{reg.fakultas} — {reg.prodi}</p>
                </div>
                <div className="ml-4 flex shrink-0 items-center gap-3">
                  <span className="chip chip-gold">PENDING</span>
                  <Link href="/admin/pendaftaran" className="text-xs font-medium text-[var(--tkd-primary)] hover:underline">Tinjau</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
