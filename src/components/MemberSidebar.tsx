'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  Award, BookOpen, CalendarCheck, FileText, LayoutDashboard, LogOut, Menu, Megaphone,
  Printer, User, Wallet, X
} from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'

const items = [
  { href: '/anggota', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/anggota/profil', label: 'Profil', icon: User },
  { href: '/anggota/absensi', label: 'Absensi', icon: CalendarCheck },
  { href: '/anggota/sabuk', label: 'Sabuk & Kejuaraan', icon: Award },
  { href: '/anggota/iuran', label: 'Iuran', icon: Wallet },
  { href: '/anggota/pengumuman', label: 'Pengumuman', icon: Megaphone },
  { href: '/anggota/materi', label: 'Materi Latihan', icon: BookOpen },
  { href: '/anggota/surat', label: 'Surat & Cetak', icon: Printer },
  { href: '/anggota/dokumen', label: 'Dokumen', icon: FileText },
]

export default function MemberSidebar({ userName }: { userName?: string | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const isActive = (href: string) => href === '/anggota' ? pathname === '/anggota' : pathname.startsWith(href)

  const nav = (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
      {items.map(item => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={`group flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[0.85rem] font-medium transition-colors ${
            isActive(item.href) ? 'bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]' : 'text-[var(--tkd-ink)]/80 hover:bg-[var(--tkd-primary-tint)]/60 hover:text-[var(--tkd-primary)]'
          }`}
        >
          <item.icon className={`h-4 w-4 shrink-0 ${isActive(item.href) ? 'text-[var(--tkd-primary)]' : 'text-[var(--tkd-muted)] group-hover:text-[var(--tkd-primary)]'}`} />
          {item.label}
        </Link>
      ))}
    </nav>
  )

  const brand = (
    <div className="flex items-center gap-3 border-b border-[var(--tkd-line)] px-5 py-5">
      <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-[var(--tkd-line)] bg-white">
        <Image src="/logo.jpg" alt="Logo Taekwondo UBG" width={40} height={40} className="h-full w-full object-contain p-0.5" unoptimized />
      </span>
      <span className="leading-tight">
        <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[var(--tkd-gold-ink)]">Area Anggota</span>
        <span className="block font-heading text-base font-semibold text-[var(--tkd-ink)]">Taekwondo UBG</span>
      </span>
    </div>
  )

  const footer = (
    <div className="border-t border-[var(--tkd-line)] p-4">
      <div className="mb-3 px-2">
        <p className="text-[0.65rem] uppercase tracking-[0.14em] text-[var(--tkd-muted)]">Masuk sebagai</p>
        <p className="truncate text-sm font-medium text-[var(--tkd-ink)]">{userName}</p>
      </div>
      <form action={logoutAction}>
        <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]">
          <LogOut className="h-4 w-4" /> Keluar
        </button>
      </form>
    </div>
  )

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--tkd-line)] bg-[var(--tkd-surface)]/95 px-4 py-3 backdrop-blur md:hidden">
        <span className="font-heading text-base font-semibold text-[var(--tkd-ink)]">Area Anggota</span>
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

      <div className={`fixed inset-0 z-50 md:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <aside className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[var(--tkd-surface)] shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          {brand}
          {nav}
          {footer}
        </aside>
      </div>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--tkd-line)] bg-[var(--tkd-surface)] md:flex">
        {brand}
        {nav}
        {footer}
      </aside>
    </>
  )
}
