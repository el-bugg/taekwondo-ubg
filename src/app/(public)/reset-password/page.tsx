import ResetPasswordForm from './ResetPasswordForm';
import { Suspense } from 'react';
import Image from 'next/image';

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 sm:px-6">
      <div className="card-surface w-full max-w-md animate-fade-in-up p-8 sm:p-10">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[var(--tkd-line)] bg-white p-1 shadow-sm">
            <Image src="/logo.jpeg" alt="Logo Taekwondo UBG" width={64} height={64} className="h-full w-full rounded-full object-contain" unoptimized />
          </div>
          <h1 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">Reset Password</h1>
          <p className="mt-2 text-sm text-[var(--tkd-muted)]">Silakan masukkan password baru Anda.</p>
        </div>

        <Suspense fallback={<div className="text-center text-sm text-[var(--tkd-muted)]">Memuat...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
