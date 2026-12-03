'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  Activity, Award, BookOpen, CalendarCheck, CalendarDays, ClipboardList, Clock, Compass,
  Download, FileText, Globe, Images, LayoutDashboard, LogOut, Mail, Megaphone, Menu,
  Newspaper, Printer, Settings, Trophy, UserCheck, Users, Wallet, X
} from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'

const menuGroups: { title?: string; items: { href: string; label: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/pendaftaran', label: 'Pendaftaran', icon: ClipboardList },
      { href: '/admin/anggota', label: 'Kelola Anggota', icon: Users },
      { href: '/admin/sesi', label: 'Sesi Latihan', icon: CalendarCheck },
      { href: '/admin/materi', label: 'Materi Latihan', icon: BookOpen },
      { href: '/admin/ujian', label: 'Ujian Sabuk', icon: Award },
      { href: '/admin/iuran', label: 'Kelola Iuran', icon: Wallet },
      { href: '/admin/pesan', label: 'Pesan Masuk', icon: Mail },
      { href: '/admin/panduan', label: 'Panduan Pengurus', icon: Compass },
    ],
  },
  {
    title: 'Manajemen Konten',
    items: [
      { href: '/admin/konten/berita', label: 'Berita', icon: Newspaper },
      { href: '/admin/konten/galeri', label: 'Galeri', icon: Images },
      { href: '/admin/konten/agenda', label: 'Agenda', icon: CalendarDays },
      { href: '/admin/konten/prestasi', label: 'Prestasi', icon: Trophy },
      { href: '/admin/konten/jadwal', label: 'Jadwal Latihan', icon: Clock },
      { href: '/admin/konten/pengurus', label: 'Pengurus', icon: UserCheck },
      { href: '/admin/konten/pengumuman', label: 'Pengumuman', icon: Megaphone },
      { href: '/admin/konten/surat', label: 'Surat & Cetak', icon: Printer },
      { href: '/admin/konten/dokumen', label: 'Dokumen', icon: FileText },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { href: '/admin/rekap', label: 'Rekap & Ekspor', icon: Download },
      { href: '/admin/pengaturan', label: 'Pengaturan Situs', icon: Settings },
      { href: '/admin/log', label: 'Log Aktivitas', icon: Activity },
      { href: '/', label: 'Lihat Website', icon: Globe },
    ],
  },
]

export default function AdminSidebar({ userName }: { userName?: string | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const isActive = (href: string) => href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

  const nav = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {menuGroups.map((group, gi) => (
        <div key={group.title ?? gi}>
          {group.title && (
            <p className="mb-2 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[var(--tkd-gold-light)]/80">{group.title}</p>
          )}
          <ul className="space-y-0.5">
            {group.items.map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  data-active={isActive(item.href)}
                  className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.83rem] font-medium transition-colors ${
                    isActive(item.href)
                      ? 'bg-white/12 text-white'
                      : 'text-[#C3CADF] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <item.icon className={`h-4 w-4 shrink-0 ${isActive(item.href) ? 'text-[var(--tkd-gold-light)]' : 'text-[#8D97B5] group-hover:text-[var(--tkd-gold-light)]'}`} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )

  const brand = (
    <Link href="/admin" className="flex items-center gap-3 border-b border-white/10 px-5 py-5" onClick={() => setOpen(false)}>
      <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-white/20 bg-white">
        <Image src="/logo.jpg" alt="Logo Taekwondo UBG" width={40} height={40} className="h-full w-full object-contain p-0.5" unoptimized />
      </span>
      <span className="leading-tight">
        <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[var(--tkd-gold-light)]">Panel Admin</span>
        <span className="block font-heading text-base font-semibold text-white">Taekwondo UBG</span>
      </span>
    </Link>
  )

  const footer = (
    <div className="border-t border-white/10 p-4">
      <div className="mb-3 px-2">
        <p className="text-[0.65rem] uppercase tracking-[0.14em] text-[#818CAF]">Masuk sebagai</p>
        <p className="truncate text-sm font-medium text-white">{userName}</p>
      </div>
      <form action={logoutAction}>
        <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#F4C3CB] transition-colors hover:bg-white/10 hover:text-white">
          <LogOut className="h-4 w-4" /> Keluar
        </button>
      </form>
    </div>
  )

  return (
    <>
      {/* Bar mobile */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--tkd-line)] bg-[var(--tkd-surface)]/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-heading text-base font-semibold text-[var(--tkd-ink)]">Panel Admin</span>
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--tkd-line)] text-[var(--tkd-ink)] transition-colors hover:border-[var(--tkd-gold)]"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Drawer mobile */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <aside className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[var(--tkd-primary-dark)] shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          {brand}
          {nav}
          {footer}
        </aside>
      </div>

      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[var(--tkd-primary-dark)] lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>
    </>
  )
}
