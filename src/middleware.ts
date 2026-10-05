/* eslint-disable @typescript-eslint/no-explicit-any */
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const role = req.auth?.user?.role
  const mustChangePassword = (req.auth?.user as any)?.mustChangePassword

  const isAuthRoute = nextUrl.pathname.startsWith('/login')
  const isAdminRoute = nextUrl.pathname.startsWith('/admin')
  const isPelatihRoute = nextUrl.pathname.startsWith('/pelatih')
  const isAnggotaRoute = nextUrl.pathname.startsWith('/anggota')

  if (isLoggedIn && mustChangePassword) {
    if (!nextUrl.pathname.startsWith('/ganti-password') && !nextUrl.pathname.startsWith('/api/')) {
      return NextResponse.redirect(new URL('/ganti-password', nextUrl))
    }
  }

  if (isAuthRoute) {
    if (isLoggedIn) {
      if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin', nextUrl))
      if (role === 'PELATIH') return NextResponse.redirect(new URL('/pelatih/sesi', nextUrl))
      return NextResponse.redirect(new URL('/anggota', nextUrl))
    }
    return null
  }

  if (!isLoggedIn && (isAdminRoute || isPelatihRoute || isAnggotaRoute)) {
    return NextResponse.redirect(new URL('/login', nextUrl))
  }

  if (isAdminRoute && role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', nextUrl))
  }

  if (isPelatihRoute && role !== 'PELATIH' && role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', nextUrl))
  }

  if (isAnggotaRoute && role !== 'ANGGOTA' && role !== 'PELATIH' && role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', nextUrl))
  }

  return null
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
