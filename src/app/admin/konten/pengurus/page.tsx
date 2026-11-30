import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createPengurus, updatePengurus, deletePengurus } from '@/app/actions/konten'
import Image from 'next/image'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaPengurus() {
  await requireRole('ADMIN')
  const semua = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })

  // Susun hierarki sederhana: root = tanpa parentId
  const roots = semua.filter(p => !p.parentId)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Pengurus (Organigram)</h1>

      {/* Form Tambah */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Pengurus</h2>
        <form action={createPengurus} className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
            <input name="nama" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
            <input name="jabatan" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Periode</label>
            <input name="periode" required placeholder="2025/2026" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Urutan</label>
            <input name="urutan" type="number" defaultValue="0" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Atasan (parentId)</label>
            <select name="parentId" className="w-full rounded-lg border border-gray-300 p-3 text-sm">
              <option value="">— Tidak ada (root) —</option>
              {semua.map(p => (
                <option key={p.id} value={p.id}>{p.nama} – {p.jabatan}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto (JPG/PNG/WEBP, maks 2MB)</label>
            <input
              type="file"
              name="foto"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="block text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[var(--tkd-primary)] hover:file:bg-red-100 w-full"
            />
          </div>
          <div className="col-span-2">
            <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)]">
              Simpan Pengurus
            </button>
          </div>
        </form>
      </div>

      {/* Preview Organigram */}
      {roots.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">Preview Organigram</h2>
          <div className="overflow-x-auto">
            <OfficerTree officers={semua} roots={roots} />
          </div>
        </div>
      )}

      {/* Daftar Edit */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Daftar Pengurus ({semua.length})</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {semua.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Belum ada pengurus.</div>
          ) : semua.map(p => (
            <details key={p.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  {p.fotoUrl ? (
                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-100 shrink-0">
                      <Image src={p.fotoUrl} alt={p.nama} fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-red-900 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.nama.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{p.nama}</p>
                    <p className="text-sm text-gray-500">{p.jabatan} — {p.periode}</p>
                    {p.parentId && (
                      <p className="text-xs text-blue-500">Atasan: {semua.find(x => x.id === p.parentId)?.nama}</p>
                    )}
                  </div>
                </div>
                <span className="text-xs text-blue-600 group-open:hidden">Edit</span>
              </summary>
              <form action={updatePengurus.bind(null, p.id)} className="grid grid-cols-2 gap-3 mt-3 border-t pt-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Nama</label>
                  <input name="nama" defaultValue={p.nama} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Jabatan</label>
                  <input name="jabatan" defaultValue={p.jabatan} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Periode</label>
                  <input name="periode" defaultValue={p.periode} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Urutan</label>
                  <input name="urutan" type="number" defaultValue={p.urutan} className="w-full rounded border border-gray-300 p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Atasan</label>
                  <select name="parentId" defaultValue={p.parentId ?? ""} className="w-full rounded border border-gray-300 p-2 text-sm">
                    <option value="">— Tidak ada (root) —</option>
                    {semua.filter(x => x.id !== p.id).map(x => (
                      <option key={x.id} value={x.id}>{x.nama} – {x.jabatan}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ganti Foto (kosongkan jika tidak berubah)</label>
                  <input
                    type="file"
                    name="foto"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="block text-xs text-gray-600 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:bg-red-50 file:text-[var(--tkd-primary)]"
                  />
                </div>
                <div className="col-span-2 flex gap-2">
                  <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Simpan Perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      await deletePengurus(p.id)
                      return { success: true }
                    }}
                    prompt="Hapus pengurus ini?"
                    buttonClass="text-red-600 hover:text-red-800 text-sm font-medium px-2"
                  />
                </div>
              </form>
            </details>
          ))}
        </div>
      </div>
    </div>
  )
}

// Komponen organigram tree
type OfficerType = {
  id: string; nama: string; jabatan: string; periode: string;
  fotoUrl: string | null; urutan: number; parentId: string | null;
}

function OfficerNode({ officer, officers, level = 0 }: { officer: OfficerType; officers: OfficerType[], level?: number }) {
  const children = officers.filter(o => o.parentId === officer.id).sort((a, b) => a.urutan - b.urutan)

  const ringColors = [
    'ring-4 ring-yellow-400',
    'ring-4 ring-blue-400',
    'ring-4 ring-green-400',
    'ring-4 ring-purple-400',
    'ring-4 ring-gray-400',
  ]
  const ringClass = ringColors[Math.min(level, ringColors.length - 1)]

  return (
    <div className="flex flex-col items-center relative z-10">
      <div className="flex flex-col items-center mb-2 z-10 bg-white">
        {officer.fotoUrl ? (
          <div className={`relative w-16 h-16 rounded-full overflow-hidden bg-gray-100 shadow-md mb-1 ${ringClass}`}>
            <Image src={officer.fotoUrl} alt={officer.nama} fill className="object-cover" unoptimized />
          </div>
        ) : (
          <div className={`w-16 h-16 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-red-900 flex items-center justify-center text-white text-xl font-bold shadow-md mb-1 ${ringClass}`}>
            {officer.nama.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-center bg-white border border-gray-200 rounded-lg px-3 py-1 shadow-sm max-w-[120px]">
          <p className="text-xs font-bold text-gray-900 truncate">{officer.nama}</p>
          <p className="text-xs text-[var(--tkd-primary)] font-medium truncate">{officer.jabatan}</p>
        </div>
      </div>
      {children.length > 0 && (
        <>
          <div className="w-px h-6 bg-gray-400" />
          <div className="flex items-start justify-center relative w-full">
            {children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-gray-400"
                style={{
                  left: 'calc(50% / ' + children.length + ' + 1rem)',
                  right: 'calc(50% / ' + children.length + ' + 1rem)',
                  width: 'calc(100% - 100% / ' + children.length + ')'
                }}
              />
            )}
            <div className="flex gap-4 items-start w-full justify-center">
              {children.map((child, i) => (
                <div key={child.id} className="flex flex-col items-center relative flex-1">
                  {children.length > 1 && (
                    <div className="absolute top-0 h-px bg-gray-400"
                      style={{
                        left: i === 0 ? '50%' : '0',
                        right: i === children.length - 1 ? '50%' : '0',
                      }}
                    />
                  )}
                  <div className="relative w-full flex justify-center h-6">
                    <div className="w-px h-full bg-gray-400 relative">
                       <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-gray-400" />
                    </div>
                  </div>
                  <OfficerNode officer={child} officers={officers} level={level + 1} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function OfficerTree({ officers, roots }: { officers: OfficerType[]; roots: OfficerType[] }) {
  return (
    <div className="flex gap-8 justify-center flex-wrap py-4">
      {roots.map(root => (
        <OfficerNode key={root.id} officer={root} officers={officers} />
      ))}
    </div>
  )
}
