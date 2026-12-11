import Link from 'next/link'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import {
  Activity, ArrowRight, ClipboardList, Images, Mail, Newspaper, Trophy, UserCheck,
} from 'lucide-react'

export default async function AdminDashboard() {
  const session = await auth()
  const [
    pendaftarBaru,
    pesanBaru,
    beritaTerbit,
    galeri,
    pengurus,
    prestasi,
    registrasiTerbaru,
    pesanTerbaru,
    aktivitas,
  ] = await Promise.all([
    prisma.registration.count({ where: { status: 'PENDING' } }),
    prisma.contactMessage.count({ where: { sudahDibaca: false } }),
    prisma.news.count({ where: { status: 'PUBLISHED' } }),
    prisma.galleryItem.count(),
    prisma.officer.count(),
    prisma.achievement.count(),
    prisma.registration.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.contactMessage.findMany({ where: { sudahDibaca: false }, orderBy: { createdAt: 'desc' }, take: 3 }),
    prisma.activityLog.findMany({ orderBy: { waktu: 'desc' }, take: 6, include: { user: { select: { nama: true } } } }),
  ])

  const stats = [
    { label: 'Pendaftaran Baru', value: pendaftarBaru, href: '/admin/pendaftaran', icon: ClipboardList },
    { label: 'Pesan Belum Dibaca', value: pesanBaru, href: '/admin/pesan', icon: Mail },
    { label: 'Berita Terbit', value: beritaTerbit, href: '/admin/konten/berita', icon: Newspaper },
    { label: 'Media Galeri', value: galeri, href: '/admin/konten/galeri', icon: Images },
    { label: 'Pengurus', value: pengurus, href: '/admin/konten/pengurus', icon: UserCheck },
    { label: 'Prestasi', value: prestasi, href: '/admin/konten/prestasi', icon: Trophy },
  ]

  return (
    <div>
      <div className="mb-8">
        <p className="eyebrow">Panel Admin</p>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--tkd-ink)]">Selamat datang, {session?.user?.name}</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Ringkasan konten dan aktivitas situs UKM Taekwondo UBG.</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map(s => (
          <Link key={s.label} href={s.href} className="card-surface card-hover flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
              <s.icon className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.66rem] font-medium uppercase tracking-wide text-[var(--tkd-muted)]">{s.label}</p>
              <p className="mt-0.5 text-xl font-bold text-[var(--tkd-ink)]">{s.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--tkd-line)] p-5">
            <h2 className="font-semibold text-[var(--tkd-ink)]">Pendaftaran menunggu</h2>
            <Link href="/admin/pendaftaran" className="inline-flex items-center gap-1 text-sm font-medium text-[var(--tkd-primary)] hover:underline">
              Lihat semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {registrasiTerbaru.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--tkd-muted)]">Tidak ada pendaftaran yang menunggu.</div>
          ) : (
            <div className="divide-y divide-[var(--tkd-line)]">
              {registrasiTerbaru.map(reg => (
                <div key={reg.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--tkd-ink)]">{reg.nama}</p>
                    <p className="truncate text-xs text-[var(--tkd-muted)]">{reg.fakultas} — {reg.prodi}</p>
                  </div>
                  <span className="chip chip-gold shrink-0">Menunggu</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--tkd-line)] p-5">
              <h2 className="font-semibold text-[var(--tkd-ink)]">Pesan belum dibaca</h2>
              <Link href="/admin/pesan" className="inline-flex items-center gap-1 text-sm font-medium text-[var(--tkd-primary)] hover:underline">
                Buka <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {pesanTerbaru.length === 0 ? (
              <div className="p-6 text-center text-sm text-[var(--tkd-muted)]">Tidak ada pesan baru.</div>
            ) : (
              <div className="divide-y divide-[var(--tkd-line)]">
                {pesanTerbaru.map(p => (
                  <div key={p.id} className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-[var(--tkd-ink)]">{p.nama}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--tkd-muted)]">{p.pesan}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface overflow-hidden">
            <div className="border-b border-[var(--tkd-line)] p-5">
              <h2 className="flex items-center gap-2 font-semibold text-[var(--tkd-ink)]"><Activity className="h-4 w-4 text-[var(--tkd-primary)]" /> Aktivitas terbaru</h2>
            </div>
            {aktivitas.length === 0 ? (
              <div className="p-6 text-center text-sm text-[var(--tkd-muted)]">Belum ada aktivitas tercatat.</div>
            ) : (
              <ul className="divide-y divide-[var(--tkd-line)]">
                {aktivitas.map(a => (
                  <li key={a.id} className="px-5 py-3">
                    <p className="text-xs text-[var(--tkd-muted)]">
                      {a.waktu.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {a.user?.nama ? ` · ${a.user.nama}` : ''}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--tkd-ink)]">{a.aksi.replaceAll('_', ' ').toLowerCase()}</p>
                    {a.detail && <p className="mt-0.5 line-clamp-1 text-xs text-[var(--tkd-muted)]">{a.detail}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
