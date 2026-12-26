'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { LogIn } from 'lucide-react'
import { loginAction } from '@/app/actions/auth'
import PasswordInput from '@/components/PasswordInput'

export default function LoginForm({ changed, expired, lang = 'id' }: { changed: boolean; expired: boolean; lang?: 'id' | 'en' }) {
  const en = lang === 'en'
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
      router.push('/admin')
      router.refresh()
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md">
        <div className="card-surface p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[var(--tkd-line)] bg-white p-1 shadow-sm">
              <Image src="/logo.jpg" alt={en ? 'Taekwondo UBG logo' : 'Logo Taekwondo UBG'} width={64} height={64} className="h-full w-full rounded-full object-contain" unoptimized />
            </div>
            <h1 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">{en ? 'Admin Login' : 'Masuk Admin'}</h1>
            <p className="mt-2 text-sm text-[var(--tkd-muted)]">
              {en ? 'For UKM officers only. Use the registered admin email.' : 'Khusus pengurus UKM. Gunakan email admin yang terdaftar.'}
            </p>
          </div>

          {changed && (
            <div role="status" className="mt-6 rounded-xl border border-[#CDE5D6] bg-[#F0F8F2] p-3 text-center text-sm text-[#225B3B]">
              {en ? 'Password changed successfully. Please sign in again.' : 'Password berhasil diubah. Silakan masuk kembali.'}
            </div>
          )}
          {expired && (
            <div role="status" className="mt-6 rounded-xl border border-[#F0D9C4] bg-[#FBF4EE] p-3 text-center text-sm text-[#8A4B1F]">
              {en ? 'Session expired. Please sign in again.' : 'Sesi berakhir. Silakan masuk kembali.'}
            </div>
          )}

          <form action={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <div role="alert" className="rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-3 text-center text-sm text-[#8E2F27]">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
                placeholder={en ? 'name@email.com' : 'nama@email.com'}
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Password</label>
              <PasswordInput
                id="password"
                name="password"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
                placeholder="Password"
                lang={lang}
              />
            </div>

            <div>
              <label htmlFor="totp" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">
                {en ? 'OTP code' : 'Kode OTP'}{' '}
                <span className="font-normal text-[var(--tkd-muted)]">
                  {en ? '(if two-step verification is active)' : '(jika kunci 2 langkah aktif)'}
                </span>
              </label>
              <input
                id="totp"
                name="totp"
                type="text"
                inputMode="text"
                autoComplete="one-time-code"
                maxLength={20}
                className="w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25"
                placeholder={en ? '6 digits or backup code' : '6 digit atau kode cadangan'}
              />
              <p className="mt-1 text-xs leading-relaxed text-[var(--tkd-muted)]">
                {en
                  ? 'Leave blank if you have not enabled two-step verification (OTP) in Settings.'
                  : 'Kosongkan jika belum mengaktifkan kunci 2 langkah (OTP) di menu Pengaturan.'}
              </p>
            </div>

            <button disabled={loading} type="submit" className="btn-primary w-full">
              <LogIn className="h-4 w-4" />
              {loading ? (en ? 'Signing in...' : 'Masuk...') : (en ? 'Sign in' : 'Masuk')}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-[var(--tkd-muted)]">
            {en ? 'Forgot password? ' : 'Lupa password? '}
            <Link href="/lupa-password" className="font-medium text-[var(--tkd-primary)] hover:underline">
              {en ? 'Reset with an OTP code sent to the admin email' : 'Reset lewat kode OTP ke email admin'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
