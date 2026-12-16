import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function requireRole(...roles: string[]) {
  const session = await auth()

  if (!session?.user || session.user.invalid) {
    redirect('/login')
  }

  if (roles.length > 0 && !roles.includes(session.user.role)) {
    throw new Error('Unauthorized: Anda tidak memiliki akses ke halaman atau aksi ini.')
  }

  return session.user
}

export async function requireActiveAdmin() {
  const user = await requireRole('ADMIN')
  if (user.mustChangePassword) redirect('/ganti-password')
  return user
}

export async function requireAdmin() {
  return requireRole('ADMIN')
}
