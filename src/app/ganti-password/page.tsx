import { requireRole } from '@/lib/authz'
import { gantiPasswordAction, logoutAction } from '@/app/actions/auth'

export default async function GantiPasswordPage() {
    await requireRole('ANGGOTA', 'PELATIH', 'ADMIN') // Just to ensure logged in

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-xl shadow-md border w-full max-w-sm">
                <h1 className="text-xl font-bold mb-4 text-center">Ganti Password Wajib</h1>
                <p className="text-sm text-gray-600 mb-6 text-center">Admin telah mereset password Anda. Anda diwajibkan mengganti password sekarang sebelum bisa mengakses sistem.</p>

                <form action={gantiPasswordAction} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Password Baru</label>
                        <input type="password" name="newPassword" required className="w-full p-2 border rounded-md" minLength={6} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Konfirmasi Password Baru</label>
                        <input type="password" name="confirmPassword" required className="w-full p-2 border rounded-md" minLength={6} />
                    </div>
                    <button type="submit" className="w-full bg-[#8B0000] text-white p-2 rounded-md hover:bg-red-900 font-semibold">Simpan Password</button>
                </form>

                <form action={logoutAction} className="mt-4">
                    <button type="submit" className="w-full text-sm text-gray-500 hover:text-gray-900 text-center">Keluar dan kembali ke login</button>
                </form>
            </div>
        </div>
    )
}
