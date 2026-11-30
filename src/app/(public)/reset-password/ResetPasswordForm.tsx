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
      <div className="text-center text-red-600 mb-6">
        <p className="font-medium mb-4">Tautan reset password tidak valid atau tidak ditemukan.</p>
        <Link href="/login" className="text-blue-600 hover:underline">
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Password Baru</label>
        <input
          type="password"
          required
          minLength={6}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password Baru</label>
        <input
          type="password"
          required
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#8B0000] focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#8B0000] text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-900 transition-colors disabled:opacity-70 mt-6"
      >
        {isPending ? 'Menyimpan...' : 'Simpan Password Baru'}
      </button>
      
      <div className="text-center mt-4">
        <Link href="/login" className="text-sm text-gray-500 hover:text-gray-900">
          Batal dan kembali ke Login
        </Link>
      </div>
    </form>
  );
}
