'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { resetPasswordWithToken } from '@/app/actions/auth';
import Link from 'next/link';

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPending, startTransition] = useTransition();

  if (!token) {
    return (
      <div className="mb-6 text-center">
        <p className="mb-4 text-sm font-medium text-[#8E2F27]">Tautan reset password tidak valid atau tidak ditemukan.</p>
        <Link href="/login" className="text-sm font-semibold text-[var(--tkd-primary)] hover:text-[var(--tkd-gold-ink)]">
          Kembali ke Login
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('Password baru dan konfirmasi tidak cocok.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await resetPasswordWithToken(token, newPassword);
        if (res?.error) {
          toast.error(res.error);
        } else {
          toast.success('Password berhasil diubah. Silakan login.');
          router.push('/login');
        }
      } catch {
        toast.error('Terjadi kesalahan sistem.');
      }
    });
  };

  const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Password Baru</label>
        <input
          id="newPassword"
          type="password"
          required
          minLength={6}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Konfirmasi Password Baru</label>
        <input
          id="confirmPassword"
          type="password"
          required
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? 'Menyimpan...' : 'Simpan Password Baru'}
      </button>

      <div className="mt-4 text-center">
        <Link href="/login" className="text-sm text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-ink)]">
          Batal dan kembali ke Login
        </Link>
      </div>
    </form>
  );
}
