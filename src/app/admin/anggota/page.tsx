import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { toggleUserActive, changeUserRole } from '@/app/actions/admin'
import PasswordResetButton from '@/components/PasswordResetButton'

export default async function KelolaAnggota() {
  await requireRole('ADMIN')

  const users = await prisma.user.findMany({
    include: { profile: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Anggota</h1>
        <p className="text-[var(--tkd-muted)] mt-1">Daftar seluruh pengguna sistem</p>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="table-tkd">
          <thead className="bg-[var(--tkd-bg)]">
            <tr>
              <th className="">Nama</th>
              <th className="">NIM / Email</th>
              <th className="">Peran</th>
              <th className="">Status</th>
              <th className="">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--tkd-line)]">
            {users.map(u => (
              <tr key={u.id} className="">
                <td className="px-4 py-4 text-sm font-medium text-[var(--tkd-ink)]">{u.nama}</td>
                <td className="px-4 py-4 text-sm text-[var(--tkd-muted)]">{u.nim || u.email || '-'}</td>
                <td className="px-4 py-4">
                  <form action={async (fd) => {
                    'use server'
                    await changeUserRole(u.id, fd.get('role') as string)
                  }} className="flex gap-1 items-center">
                    <select name="role" defaultValue={u.role} className="input-tkd !w-auto !py-1 !px-2 !text-xs">
                      <option value="ANGGOTA">ANGGOTA</option>
                      <option value="PELATIH">PELATIH</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <button type="submit" className="btn-primary !px-2 !py-1 !text-xs !rounded-md">
                      Ubah
                    </button>
                  </form>
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${u.isActive ? 'chip chip-gold' : 'chip chip-maroon'}`}>
                    {u.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-2 flex-wrap">
                    <form action={async () => {
                      'use server'
                      await toggleUserActive(u.id)
                    }}>
                      <button type="submit" className={`text-xs px-2 py-1 rounded ${u.isActive ? 'chip chip-muted hover:opacity-80' : 'chip chip-gold hover:opacity-80'}`}>
                        {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </form>
                    <PasswordResetButton userId={u.id} userName={u.nama} />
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
