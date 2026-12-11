import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { nextUrl } = req
  const user = req.auth?.user
  const isValid = !!user && !user.invalid
  const isLoggedIn = isValid
  const role = user?.role
  const mustChangePassword = user?.mustChangePassword

  const isLoginRoute = nextUrl.pathname.startsWith('/login')
  const isPasswordRoute = nextUrl.pathname.startsWith('/ganti-password')
  const isAdminRoute = nextUrl.pathname.startsWith('/admin')

  if (isLoggedIn && mustChangePassword && !isPasswordRoute && !nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.redirect(new URL('/ganti-password', nextUrl))
  }

  if (isLoginRoute) {
    if (!isLoggedIn) return null
    if (mustChangePassword) return NextResponse.redirect(new URL('/ganti-password', nextUrl))
    return NextResponse.redirect(new URL('/admin', nextUrl))
  }

  if (isPasswordRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', nextUrl))
  }

  if (isAdminRoute) {
    if (!isLoggedIn) return NextResponse.redirect(new URL('/login', nextUrl))
    if (role !== 'ADMIN') return NextResponse.redirect(new URL('/', nextUrl))
  }

  return null
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
