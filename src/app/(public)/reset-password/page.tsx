import ResetPasswordForm from './ResetPasswordForm';
import { Suspense } from 'react';
import Image from 'next/image';

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 max-w-md w-full p-8 animate-fade-in-up">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-[#8B0000] p-2 rounded-full mb-4">
            <div className="relative h-12 w-12 bg-white rounded-full flex items-center justify-center overflow-hidden">
              <Image src="/logo.jpeg" alt="Logo Taekwondo UBG" width={40} height={40} className="object-contain" unoptimized />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Reset Password</h1>
          <p className="text-sm text-gray-500 text-center mt-2">
            Silakan masukkan password baru Anda.
          </p>
        </div>

        <Suspense fallback={<div className="text-center text-gray-500">Memuat...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
