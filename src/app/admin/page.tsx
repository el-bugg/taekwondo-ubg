import prisma from '@/lib/prisma'

import { auth } from "@/lib/auth"
import Link from "next/link"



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
    { label: 'Anggota Aktif', value: totalAnggota, icon: '👥', color: 'bg-blue-50 border-blue-200 text-blue-700', href: '/admin/anggota' },
    { label: 'Pendaftaran Baru', value: pendaftarBaru, icon: '📋', color: 'bg-yellow-50 border-yellow-200 text-yellow-700', href: '/admin/pendaftaran' },
    { label: 'Pesan Belum Dibaca', value: totalPesan, icon: '✉️', color: 'bg-green-50 border-green-200 text-green-700', href: '/admin/pesan' },
    { label: 'Total Iuran', value: `Rp ${totalIuran.toLocaleString('id-ID')}`, icon: '💰', color: 'bg-purple-50 border-purple-200 text-purple-700', href: '/admin/iuran' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Selamat datang, {session?.user?.name} 👋</h1>
        <p className="text-gray-500 mt-1">Berikut ringkasan kondisi Taekwondo UBG saat ini.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`rounded-xl border p-5 card-hover ${s.color}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{s.label}</p>
              <span className="text-2xl">{s.icon}</span>
            </div>
            <p className="text-3xl font-extrabold mt-2">{s.value}</p>
          </Link>
        ))}
      </div>

      {/* Recent Registrations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Pendaftaran Terbaru</h2>
          <Link href="/admin/pendaftaran" className="text-sm text-[#8B0000] hover:underline">Lihat semua →</Link>
        </div>
        {registrasiPending.length === 0 ? (
          <div className="p-8 text-center text-gray-400">Tidak ada pendaftaran baru.</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {registrasiPending.map((reg) => (
              <div key={reg.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{reg.nama}</p>
                  <p className="text-xs text-gray-400">{reg.fakultas} — {reg.prodi}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-xs text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">PENDING</span>
                  <Link href="/admin/pendaftaran" className="text-xs text-[#8B0000] hover:underline">Tinjau</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
