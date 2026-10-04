import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { toggleUserActive, changeUserRole, resetUserPassword } from '@/app/actions/admin'

export default async function KelolaAnggota() {
  await requireRole('ADMIN')

  const users = await prisma.user.findMany({
    include: { profile: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Anggota</h1>
        <p className="text-gray-500 mt-1">Daftar seluruh pengguna sistem</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nama</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">NIM / Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Peran</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-4 text-sm font-medium text-gray-900">{u.nama}</td>
                <td className="px-4 py-4 text-sm text-gray-500">{u.nim || u.email || '-'}</td>
                <td className="px-4 py-4">
                  <form action={async (fd) => {
                    'use server'
                    await changeUserRole(u.id, fd.get('role') as string)
                  }} className="flex gap-1 items-center">
                    <select name="role" defaultValue={u.role} className="text-sm border border-gray-300 rounded p-1">
                      <option value="ANGGOTA">ANGGOTA</option>
                      <option value="PELATIH">PELATIH</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <button type="submit" className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">
                      Ubah
                    </button>
                  </form>
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-2 flex-wrap">
                    <form action={async () => {
                      'use server'
                      await toggleUserActive(u.id)
                    }}>
                      <button type="submit" className={`text-xs px-2 py-1 rounded ${u.isActive ? 'bg-orange-100 text-orange-700 hover:bg-orange-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                        {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </form>
                    <form action={async () => {
                      'use server'
                      await resetUserPassword(u.id)
                    }}>
                      <button type="submit" className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 hover:bg-gray-200">
                        Reset Password
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
