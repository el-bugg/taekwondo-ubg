'use client'

import { resetUserPassword } from '@/app/actions/admin'

export default function PasswordResetButton({ userId, userName }: { userId: string, userName: string }) {
    const handleReset = async () => {
        if (!confirm(`Reset password untuk ${userName} menjadi acak?`)) return

        try {
            const res = await resetUserPassword(userId)
            if (res.error) {
                alert(res.error)
            } else {
                alert(`Berhasil! Password sementara untuk ${userName} adalah:\n\n${res.tempPassword}\n\nSilakan berikan password ini kepada pengguna. Mereka akan dipaksa menggantinya saat login berikutnya.`)
            }
        } catch (e) {
            alert('Terjadi kesalahan')
        }
    }

    return (
        <button onClick={handleReset} type="button" className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 hover:bg-gray-200">
            Reset Password
        </button>
    )
}
