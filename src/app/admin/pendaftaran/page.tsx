import prisma from '@/lib/prisma'

import Link from "next/link"
import { approveRegistration, rejectRegistration } from "@/app/actions/admin"



export default async function PendaftaranAdmin() {
  const registrations = await prisma.registration.findMany({ orderBy: { createdAt: 'desc' } })

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    }
    return map[status] ?? 'bg-gray-100 text-gray-700'
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pendaftaran Anggota Baru</h1>
        <p className="text-gray-500 mt-1">Tinjau dan setujui atau tolak pendaftaran dari calon anggota.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nama</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">NIM</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Fakultas / Prodi</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">WA</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-400">Belum ada pendaftar.</td>
              </tr>
            ) : (
              registrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-medium text-gray-900">{reg.nama}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{reg.nim}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">
                    <p>{reg.fakultas}</p>
                    <p className="text-xs text-gray-400">{reg.prodi}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">{reg.noWa}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusBadge(reg.status)}`}>{reg.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center space-x-2">
                      {reg.status === 'PENDING' && (
                        <>
                          <form action={async () => { 'use server'; await approveRegistration(reg.id); }}>
                            <button type="submit" className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 font-medium transition-colors">
                              ✓ Setujui
                            </button>
                          </form>
                          <form action={async () => { 'use server'; await rejectRegistration(reg.id); }}>
                            <button type="submit" className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 font-medium transition-colors">
                              ✗ Tolak
                            </button>
                          </form>
                        </>
                      )}
                      {reg.status !== 'PENDING' && (
                        <span className="text-xs text-gray-400">Sudah diproses</span>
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
