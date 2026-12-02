'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { LogIn } from 'lucide-react'
import { loginAction } from '@/app/actions/auth'

export default function LoginForm({ adminWa }: { adminWa: string }) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await loginAction(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push('/anggota')
      router.refresh()
    }
  }

  const waText = encodeURIComponent('Halo Admin Taekwondo UBG, saya mengalami kesulitan untuk login / lupa password. Mohon bantuannya.')

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md">
        <div className="card-surface p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[var(--tkd-line)] bg-white p-1 shadow-sm">
              <Image src="/logo.jpeg" alt="Logo Taekwondo UBG" width={64} height={64} className="h-full w-full rounded-full object-contain" unoptimized />
            </div>
            <h1 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">Masuk ke akun Anda</h1>
            <p className="mt-2 text-sm text-[var(--tkd-muted)]">Gunakan email atau NIM yang terdaftar.</p>
          </div>

          <form action={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <div role="alert" className="rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-3 text-center text-sm text-[#8E2F27]">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="identifier" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Email / NIM</label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                required
                autoComplete="username"
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
                placeholder="Email atau NIM"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
                placeholder="Password"
              />
            </div>

            <button disabled={loading} type="submit" className="btn-primary w-full">
              <LogIn className="h-4 w-4" />
              {loading ? 'Masuk...' : 'Masuk'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--tkd-muted)]">
            Lupa password?{' '}
            <a href={`https://wa.me/${adminWa}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--tkd-primary)] hover:text-[var(--tkd-gold-ink)]">
              Hubungi admin
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
