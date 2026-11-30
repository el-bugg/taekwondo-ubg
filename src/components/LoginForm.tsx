'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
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
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 shadow-lg rounded-lg">
        <div className="flex flex-col items-center">
          <div className="relative h-20 w-20 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-md mb-4">
            <Image src="/logo.jpeg" alt="Logo Taekwondo UBG" width={64} height={64} className="object-contain" unoptimized />
          </div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Masuk ke Akun Anda
          </h2>
        </div>
        <form action={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm text-center">
              {error}
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label className="sr-only">Email / NIM</label>
              <input name="identifier" type="text" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-red-500 focus:border-red-500 focus:z-10 sm:text-sm" placeholder="Email atau NIM" />
            </div>
            <div>
              <label className="sr-only">Password</label>
              <input name="password" type="password" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-red-500 focus:border-red-500 focus:z-10 sm:text-sm" placeholder="Password" />
            </div>
          </div>

          <div>
            <button disabled={loading} type="submit" className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-red-700 hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50">
              {loading ? 'Masuk...' : 'Masuk'}
            </button>
          </div>
          <div className="text-center mt-4">
            <p className="text-sm text-gray-500">
              Lupa password? <a href={`https://wa.me/${adminWa}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="text-red-700 font-medium hover:underline">Hubungi Admin</a>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
