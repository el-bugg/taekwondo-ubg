import prisma from '@/lib/prisma'
import { approveRegistration, rejectRegistration } from "@/app/actions/admin"



export default async function PendaftaranAdmin() {
  const registrations = await prisma.registration.findMany({ orderBy: { createdAt: 'desc' } })

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      PENDING: 'chip chip-gold',
      APPROVED: 'chip chip-gold',
      REJECTED: 'chip chip-muted',
    }
    return map[status] ?? 'bg-[var(--tkd-primary-tint)] text-[var(--tkd-ink)]'
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Pendaftaran Anggota Baru</h1>
        <p className="text-[var(--tkd-muted)] mt-1">Tinjau dan setujui atau tolak pendaftaran dari calon anggota.</p>
      </div>

      <div className="card-surface overflow-hidden">
        <table className="table-tkd">
          <thead className="bg-[var(--tkd-bg)]">
            <tr>
              <th className="">Nama</th>
              <th className="">NIM</th>
              <th className="">Fakultas / Prodi</th>
              <th className="">WA</th>
              <th className="">Status</th>
              <th className="">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--tkd-line)]">
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[var(--tkd-muted)]">Belum ada pendaftar.</td>
              </tr>
            ) : (
              registrations.map((reg) => (
                <tr key={reg.id} className="">
                  <td className="px-5 py-4 text-sm font-medium text-[var(--tkd-ink)]">{reg.nama}</td>
                  <td className="px-5 py-4 text-sm text-[var(--tkd-muted)]">{reg.nim}</td>
                  <td className="px-5 py-4 text-sm text-[var(--tkd-muted)]">
                    <p>{reg.fakultas}</p>
                    <p className="text-xs text-[var(--tkd-muted)]">{reg.prodi}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-[var(--tkd-muted)]">{reg.noWa}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusBadge(reg.status)}`}>{reg.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center space-x-2">
                      {reg.status === 'PENDING' && (
                        <>
                          <form action={async () => { 'use server'; await approveRegistration(reg.id); }}>
                            <button type="submit" className="btn-primary !px-3 !py-1.5 !text-xs">
                              ✓ Setujui
                            </button>
                          </form>
                          <form action={async () => { 'use server'; await rejectRegistration(reg.id); }}>
                            <button type="submit" className="btn-outline !px-3 !py-1.5 !text-xs">
                              ✗ Tolak
                            </button>
                          </form>
                        </>
                      )}
                      {reg.status !== 'PENDING' && (
                        <span className="text-xs text-[var(--tkd-muted)]">Sudah diproses</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
