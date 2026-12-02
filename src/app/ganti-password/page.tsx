import { requireRole } from '@/lib/authz'
import { gantiPasswordAction, logoutAction } from '@/app/actions/auth'
import { KeyRound } from 'lucide-react'

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'

export default async function GantiPasswordPage() {
    await requireRole('ANGGOTA', 'PELATIH', 'ADMIN')

    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--tkd-bg)] p-4">
            <div className="card-surface w-full max-w-sm p-7 sm:p-8">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                    <KeyRound className="h-5 w-5" />
                </span>
                <h1 className="mt-4 text-center text-xl font-semibold text-[var(--tkd-ink)]">Ganti Password Wajib</h1>
                <p className="mt-2 text-center text-sm leading-relaxed text-[var(--tkd-muted)]">
                    Admin telah mereset password Anda. Ganti password sekarang sebelum mengakses sistem.
                </p>

                <form action={gantiPasswordAction} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Password Baru</label>
                        <input id="newPassword" type="password" name="newPassword" required className={inputClass} minLength={6} />
                    </div>
                    <div>
                        <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Konfirmasi Password Baru</label>
                        <input id="confirmPassword" type="password" name="confirmPassword" required className={inputClass} minLength={6} />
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
