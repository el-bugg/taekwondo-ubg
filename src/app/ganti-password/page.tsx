import { requireRole } from '@/lib/authz'
import { gantiPasswordAction, logoutAction } from '@/app/actions/auth'
import { KeyRound } from 'lucide-react'
import PasswordInput from '@/components/PasswordInput'

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'

const errors: Record<string, string> = {
  pendek: 'Password minimal 12 karakter.',
  kombinasi: 'Password harus mengandung huruf dan angka.',
  cocok: 'Konfirmasi password tidak cocok.',
}

export default async function GantiPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  await requireRole('ADMIN')
  const params = await searchParams
  const error = params.error ? errors[params.error] : null

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--tkd-bg)] p-4">
      <div className="card-surface w-full max-w-sm p-7 sm:p-8">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
          <KeyRound className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-center text-xl font-semibold text-[var(--tkd-ink)]">Ganti Password Wajib</h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-[var(--tkd-muted)]">
          Ganti password awal Anda sebelum mengakses panel admin. Setelah tersimpan, Anda akan diminta masuk kembali.
        </p>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-3 text-center text-sm text-[#8E2F27]">
            {error}
          </div>
        )}

        <form action={gantiPasswordAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Password Baru</label>
            <PasswordInput id="newPassword" name="newPassword" required className={inputClass} minLength={12} autoComplete="new-password" />
            <p className="mt-1.5 text-xs text-[var(--tkd-muted)]">Minimal 12 karakter, kombinasi huruf dan angka.</p>
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Konfirmasi Password Baru</label>
            <PasswordInput id="confirmPassword" name="confirmPassword" required className={inputClass} minLength={12} autoComplete="new-password" />
          </div>
          <button type="submit" className="btn-primary w-full">Simpan Password</button>
        </form>

        <form action={logoutAction} className="mt-4">
          <button type="submit" className="w-full text-center text-sm text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-ink)]">
            Keluar dan kembali ke login
          </button>
        </form>
      </div>
    </div>
  )
}
