'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { requestResetOtpAction, resetPasswordOtpAction } from '@/app/actions/auth'
import PasswordInput from '@/components/PasswordInput'

const inputClass =
  'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'

export default function ForgotPasswordForm({ lang = 'id' }: { lang?: 'id' | 'en' }) {
  const en = lang === 'en'
  const router = useRouter()
  const [step, setStep] = useState<'email' | 'reset'>('email')
  const [email, setEmail] = useState('')
  const [info, setInfo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setTimeout(() => setResendCooldown(seconds => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendCooldown])

  async function handleRequest(formData: FormData) {
    setLoading(true)
    setError(null)
    setInfo(null)
    const result = await requestResetOtpAction(formData)
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    setEmail(String(formData.get('email') ?? '').trim().toLowerCase())
    setInfo(result.message ?? (en ? 'An OTP code has been sent.' : 'Kode OTP sudah dikirim.'))
    setResendCooldown(60)
    setStep('reset')
    setLoading(false)
  }

  async function handleResend() {
    setResending(true)
    setError(null)
    const formData = new FormData()
    formData.set('email', email)
    const result = await requestResetOtpAction(formData)
    if (result.error) setError(result.error)
    else {
      setInfo(result.message ?? null)
      setResendCooldown(60)
    }
    setResending(false)
  }

  async function handleReset(formData: FormData) {
    setLoading(true)
    setError(null)
    formData.set('email', email)
    const result = await resetPasswordOtpAction(formData)
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    router.push('/login?changed=1')
    router.refresh()
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md">
        <div className="card-surface p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[var(--tkd-line)] bg-white p-1 shadow-sm">
              <Image src="/logo.jpg" alt={en ? 'Taekwondo UBG logo' : 'Logo Taekwondo UBG'} width={64} height={64} className="h-full w-full rounded-full object-contain" unoptimized />
            </div>
            <h1 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">
              {step === 'email'
                ? (en ? 'Forgot Admin Password' : 'Lupa Password Admin')
                : (en ? 'Enter OTP Code' : 'Masukkan Kode OTP')}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--tkd-muted)]">
              {step === 'email'
                ? (en
                    ? 'Enter the registered admin email. We will send a 6-digit OTP code to that email.'
                    : 'Masukkan email admin yang terdaftar. Kami akan mengirim kode OTP 6 digit ke email tersebut.')
                : (en
                    ? `The OTP code was sent to ${email}. Enter the code then create a new password.`
                    : `Kode OTP dikirim ke ${email}. Masukkan kode itu lalu buat password baru.`)}
            </p>
          </div>

          {info && (
            <div role="status" className="mt-6 rounded-xl border border-[#CDE5D6] bg-[#F0F8F2] p-3 text-center text-sm text-[#225B3B]">
              {info}
            </div>
          )}
          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-3 text-center text-sm text-[#8E2F27]">
              {error}
            </div>
          )}

          {step === 'email' ? (
            <form action={handleRequest} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-[var(--tkd-muted)]" aria-hidden /> {en ? 'Admin Email' : 'Email Admin'}
                  </span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  className={inputClass}
                  placeholder={en ? 'name@email.com' : 'nama@email.com'}
                />
              </div>

              <button disabled={loading} type="submit" className="btn-primary w-full">
                <KeyRound className="h-4 w-4" />
                {loading ? (en ? 'Sending code...' : 'Mengirim kode...') : (en ? 'Send OTP Code' : 'Kirim Kode OTP')}
              </button>
            </form>
          ) : (
            <form action={handleReset} className="mt-8 space-y-4">
              <div>
                <label htmlFor="otp" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[var(--tkd-muted)]" aria-hidden /> {en ? 'OTP Code' : 'Kode OTP'}
                  </span>
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  className={`${inputClass} text-center text-lg font-semibold tracking-[0.5em]`}
                  placeholder="000000"
                />
                <p className="mt-1.5 text-xs text-[var(--tkd-muted)]">
                  {en
                    ? 'Use the 6-digit code from the latest email (subject: Admin Password Reset OTP Code). The code is valid for 10 minutes.'
                    : 'Pakai kode 6 digit dari email terbaru (subjek: Kode OTP Reset Password Admin). Kode berlaku 10 menit.'}
                </p>
              </div>
              <div>
                <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">
                  {en ? 'New Password' : 'Password Baru'}
                </label>
                <PasswordInput
                  id="newPassword"
                  name="newPassword"
                  required
                  minLength={12}
                  autoComplete="new-password"
                  className={inputClass}
                  placeholder={en ? 'At least 12 characters' : 'Minimal 12 karakter'}
                  lang={lang}
                />
                <p className="mt-1.5 text-xs text-[var(--tkd-muted)]">
                  {en ? 'At least 12 characters, letters and numbers.' : 'Minimal 12 karakter, kombinasi huruf dan angka.'}
                </p>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">
                  {en ? 'Repeat New Password' : 'Ulangi Password Baru'}
                </label>
                <PasswordInput
                  id="confirmPassword"
                  name="confirmPassword"
                  required
                  minLength={12}
                  autoComplete="new-password"
                  className={inputClass}
                  lang={lang}
                />
              </div>

              <button disabled={loading} type="submit" className="btn-primary w-full">
                <KeyRound className="h-4 w-4" />
                {loading ? (en ? 'Saving...' : 'Menyimpan...') : (en ? 'Save New Password' : 'Simpan Password Baru')}
              </button>

              <div className="flex flex-col items-center gap-2 pt-2 text-center text-xs text-[var(--tkd-muted)]">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending || resendCooldown > 0}
                  className="font-medium text-[var(--tkd-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resending
                    ? (en ? 'Resending...' : 'Mengirim ulang...')
                    : resendCooldown > 0
                      ? (en ? `Resend OTP code (${resendCooldown}s)` : `Kirim ulang kode OTP (${resendCooldown} dtk)`)
                      : (en ? 'Resend OTP code' : 'Kirim ulang kode OTP')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('email')
                    setError(null)
                    setInfo(null)
                  }}
                  className="inline-flex items-center gap-1 hover:text-[var(--tkd-ink)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> {en ? 'Change email' : 'Ganti email'}
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-xs leading-relaxed text-[var(--tkd-muted)]">
            {en ? 'Already remember your password? ' : 'Sudah ingat password? '}
            <Link href="/login" className="font-medium text-[var(--tkd-primary)] hover:underline">
              {en ? 'Back to sign in' : 'Kembali ke halaman masuk'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
