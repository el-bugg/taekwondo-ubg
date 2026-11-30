'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { resetUserPassword, generateResetToken } from '@/app/actions/admin'

export default function PasswordResetButton({ userId, userName }: { userId: string, userName: string }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [tempPassword, setTempPassword] = useState<string | null>(null)

    const handleGenerateTempPassword = () => {
        startTransition(async () => {
            try {
                const res = await resetUserPassword(userId)
                if (res.error) {
                    toast.error(res.error)
                } else {
                    setTempPassword(res.tempPassword || null)
                    toast.success('Password sementara berhasil dibuat')
                }
            } catch {
                toast.error('Terjadi kesalahan')
            }
        })
    }

    const handleSendWhatsApp = () => {
        startTransition(async () => {
            try {
                const res = await generateResetToken(userId)
                if (res.error) {
                    toast.error(res.error)
                } else {
                    toast.success('Tautan reset berhasil dibuat')
                    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
                    const resetLink = `${baseUrl}/reset-password?token=${res.token}`
                    let noWa = res.noWa || ''
                    if (noWa.startsWith('0')) noWa = '62' + noWa.slice(1)
                    if (!noWa) noWa = '6280000000000' // fallback jika kosong
                    const text = encodeURIComponent(`Halo ${userName},\n\nBerikut adalah tautan untuk mengatur ulang password akun Taekwondo UBG Anda:\n\n${resetLink}\n\nTautan ini hanya berlaku selama 24 jam.\n\nTerima kasih.`)
                    const waUrl = `https://wa.me/${noWa}?text=${text}`
                    window.open(waUrl, '_blank')
                    setIsOpen(false)
                }
            } catch {
                toast.error('Terjadi kesalahan')
            }
        })
    }

    return (
        <>
            <button onClick={() => setIsOpen(true)} type="button" className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 hover:bg-gray-200">
                Reset Password
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => !isPending && setIsOpen(false)}>
                    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-fade-in-up" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Reset Password untuk {userName}</h3>

                        {tempPassword ? (
                            <div>
                                <p className="text-sm text-gray-500 mb-4">Berhasil! Password sementara untuk {userName} adalah:</p>
                                <div className="bg-gray-100 p-3 rounded text-center text-xl font-mono font-bold tracking-wider mb-4 select-all">
                                    {tempPassword}
                                </div>
                                <p className="text-xs text-red-600 mb-6">Silakan salin dan berikan password ini kepada pengguna. Mereka akan dipaksa menggantinya saat login berikutnya.</p>
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            navigator.clipboard.writeText(tempPassword);
                                            toast.success('Disalin ke clipboard!')
                                        }}
                                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                                    >
                                        Salin
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setIsOpen(false); setTempPassword(null); }}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <p className="text-sm text-gray-500 mb-6">Pilih metode reset password yang diinginkan:</p>

                                <div className="flex flex-col gap-3">
                                    <button
                                        type="button"
                                        onClick={handleSendWhatsApp}
                                        disabled={isPending}
                                        className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                                    >
                                        {isPending ? 'Memproses...' : 'Kirim Tautan via WhatsApp'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleGenerateTempPassword}
                                        disabled={isPending}
                                        className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        Buat Password Sementara
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        disabled={isPending}
                                        className="w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-2"
                                    >
                                        Kembali
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}
