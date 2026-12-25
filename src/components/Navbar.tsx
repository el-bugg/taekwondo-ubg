'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Menu, X, ArrowUpRight, LogOut, LayoutDashboard } from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'
import { siteSetting, type SiteSettings } from '@/lib/site-setting-values'
import type { Lang } from '@/lib/i18n'
import LanguageToggle from '@/components/LanguageToggle'

const navLinks = [
  { href: '/', label: 'Beranda', labelEn: 'Home' },
  { href: '/tentang', label: 'Tentang', labelEn: 'About' },
  { href: '/jadwal', label: 'Jadwal', labelEn: 'Schedule' },
  { href: '/prestasi', label: 'Prestasi', labelEn: 'Achievements' },
  { href: '/berita', label: 'Berita', labelEn: 'News' },
  { href: '/galeri', label: 'Galeri', labelEn: 'Gallery' },
  { href: '/kontak', label: 'Kontak', labelEn: 'Contact' },
]

export default function Navbar({ settings = {}, isAdmin = false, lang = 'id' }: { settings?: SiteSettings; isAdmin?: boolean; lang?: Lang }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const siteName = siteSetting(settings, 'site_name', 'Taekwondo UBG')
  const en = lang === 'en'
  const label = (link: (typeof navLinks)[number]) => (en ? link.labelEn : link.label)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-all duration-500 ${
        scrolled
          ? 'border-[var(--tkd-line)] bg-white/92 shadow-[0_10px_30px_-24px_rgba(8,19,64,0.5)] backdrop-blur-lg'
          : 'border-transparent bg-[var(--tkd-bg)]/85 backdrop-blur-sm'
      }`}
    >
      <div className="container-tkd">
        <div className={`flex items-center justify-between gap-4 transition-[height] duration-500 ease-out ${scrolled ? 'h-[3.85rem]' : 'h-[4.5rem]'}`}>
          <Link href="/" className="group flex min-w-0 items-center gap-3">
            <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--tkd-line)] bg-white shadow-[0_6px_18px_-12px_rgba(8,19,64,0.45)] transition-all duration-500 group-hover:scale-105 ${scrolled ? 'h-9 w-9' : 'h-11 w-11'}`}>
              <Image
                src={siteSetting(settings, 'site_logo', '/logo.jpg')}
                alt={`Logo ${siteName}`}
                width={44}
                height={44}
                className="h-full w-full object-contain p-1"
                unoptimized
              />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className={`font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-ink)] transition-all duration-500 ${scrolled ? 'text-[0.58rem]' : 'text-[0.65rem]'}`}>UKM</span>
              <span className={`truncate font-heading font-bold leading-tight tracking-wide text-[var(--tkd-ink)] transition-all duration-500 ${scrolled ? 'text-[1.05rem]' : 'text-[1.18rem]'}`}>{siteName}</span>
            </span>
          </Link>

          <div className="hidden items-center gap-0.5 lg:flex">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="link-underline rounded-full px-2 py-2 text-[0.82rem] font-medium text-[var(--tkd-ink)]/85 transition-colors hover:text-[var(--tkd-primary)] xl:px-2.5"
              >
                {label(link)}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-2.5 lg:flex">
            <LanguageToggle lang={lang} />
            {isAdmin ? (
              <>
                <Link
                  href="/admin"
                  className="btn-primary btn-sm"
                >
                  <LayoutDashboard className="h-4 w-4" /> Admin
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="btn-outline btn-sm"
                  >
                    <LogOut className="h-4 w-4" /> {en ? 'Log out' : 'Keluar'}
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/daftar"
                className="btn-primary btn-sm group"
              >
                {en ? 'Register' : 'Daftar'}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            )}
          </div>

          <button
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--tkd-line)] bg-white text-[var(--tkd-ink)] transition-colors hover:border-[var(--tkd-primary)] hover:text-[var(--tkd-primary)] lg:hidden"
            onClick={() => setMobileOpen(open => !open)}
            aria-label={mobileOpen ? (en ? 'Close menu' : 'Tutup menu') : (en ? 'Open menu' : 'Buka menu')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={`grid overflow-hidden border-t border-transparent bg-[var(--tkd-surface)] transition-all duration-500 ease-out lg:hidden ${
          mobileOpen ? 'grid-rows-[1fr] border-[var(--tkd-line)] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0">
          <div className="container-tkd space-y-1 py-4">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--tkd-ink)] transition-colors hover:bg-[var(--tkd-primary-tint)] hover:text-[var(--tkd-primary)]"
                onClick={() => setMobileOpen(false)}
              >
                {label(link)}
              </Link>
            ))}
            <div className="px-3 pt-2">
              <LanguageToggle lang={lang} compact />
            </div>
            <div className="flex gap-2 border-t border-[var(--tkd-line)] pt-3">
              {isAdmin ? (
                <>
                  <Link href="/admin" className="btn-primary flex-1 !py-2.5 text-sm" onClick={() => setMobileOpen(false)}>
                    {en ? 'Admin Panel' : 'Panel Admin'}
                  </Link>
                  <form action={logoutAction} className="flex flex-1">
                    <button type="submit" className="btn-outline w-full !py-2.5 text-sm">{en ? 'Log out' : 'Keluar'}</button>
                  </form>
                </>
              ) : (
                <Link href="/daftar" className="btn-primary flex-1 !py-2.5 text-sm" onClick={() => setMobileOpen(false)}>
                  {en ? 'Join us' : 'Daftar anggota'}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
