'use client'

import Link from 'next/link'
import { useState } from 'react'
import Image from 'next/image'
import { logoutAction } from '@/app/actions/auth'
import { siteSetting, type SiteSettings } from '@/lib/site-setting-values'

const navLinks = [
  { href: '/', label: 'Beranda' },
  { href: '/tentang', label: 'Tentang' },
  { href: '/jadwal', label: 'Jadwal' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/prestasi', label: 'Prestasi' },
  { href: '/berita', label: 'Berita' },
  { href: '/galeri', label: 'Galeri' },
  { href: '/kontak', label: 'Kontak' },
]

type NavbarSession = { user?: { role?: string | null } | null } | null

export default function Navbar({ session, settings = {} }: { session?: NavbarSession; settings?: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const isLoggedIn = !!session?.user
  const isAdminOrPelatih = session?.user?.role === 'ADMIN' || session?.user?.role === 'PELATIH'

  return (
    <nav className="bg-[#8B0000] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative h-10 w-10 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-md">
              <Image
                src={siteSetting(settings, 'site_logo', '/logo.jpeg')}
                alt={`Logo ${siteSetting(settings, 'site_name', 'Taekwondo UBG')}`}
                width={40}
                height={40}
                className="object-contain p-0.5"
                unoptimized
              />
            </div>
            <span className="text-lg font-extrabold tracking-wide group-hover:text-red-200 transition-colors">
              {siteSetting(settings, 'site_name', 'Taekwondo UBG')}
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-md text-sm font-medium hover:bg-red-900 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-2">
            {!isLoggedIn ? (
              <>
                <Link
                  href="/daftar"
                  className="bg-white text-[#8B0000] hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow"
                >
                  Daftar
                </Link>
                <Link
                  href="/login"
                  className="bg-gray-900 text-white hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  Login
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href={isAdminOrPelatih ? "/admin" : "/anggota"}
                  className="bg-white text-[#8B0000] hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow"
                >
                  {isAdminOrPelatih ? "Kembali ke Menu Admin" : "Kembali ke Menu Anggota"}
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="bg-gray-900 text-white hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                  >
                    Keluar
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-md hover:bg-red-900 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#6B0000] px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-red-900 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-red-800 flex space-x-2">
            {!isLoggedIn ? (
              <>
                <Link href="/daftar" className="flex-1 text-center bg-white text-[#8B0000] px-4 py-2 rounded-lg text-sm font-bold" onClick={() => setMobileOpen(false)}>
                  Daftar
                </Link>
                <Link href="/login" className="flex-1 text-center bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
              </>
            ) : (
              <>
                <Link href={isAdminOrPelatih ? "/admin" : "/anggota"} className="flex-1 text-center bg-white text-[#8B0000] px-4 py-2 rounded-lg text-sm font-bold" onClick={() => setMobileOpen(false)}>
                  Kembali ke Menu {isAdminOrPelatih ? "Admin" : "Anggota"}
                </Link>
                <form action={logoutAction} className="flex-1 flex">
                  <button type="submit" className="flex-1 text-center bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold">
                    Keluar
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
