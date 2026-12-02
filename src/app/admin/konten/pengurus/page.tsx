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
      <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-6">Kelola Pengurus (Organigram)</h1>

      {/* Form Tambah */}
      <div className="card-surface p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Pengurus</h2>
        <form action={createPengurus} className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-tkd">Nama</label>
            <input name="nama" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Jabatan</label>
            <input name="jabatan" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Periode</label>
            <input name="periode" required placeholder="2025/2026" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Urutan</label>
            <input name="urutan" type="number" defaultValue="0" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Atasan (parentId)</label>
            <select name="parentId" className="input-tkd">
              <option value="">— Tidak ada (root) —</option>
              {semua.map(p => (
                <option key={p.id} value={p.id}>{p.nama} – {p.jabatan}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-tkd">Foto (JPG/PNG/WEBP, maks 2MB)</label>
            <input
              type="file"
              name="foto"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="input-tkd !p-0 !border-0 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)] hover:file:bg-[var(--tkd-primary-tint)]/70"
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
        <div className="card-surface p-6 mb-6">
          <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Preview Organigram</h2>
          <div className="overflow-x-auto">
            <OfficerTree officers={semua} roots={roots} />
          </div>
        </div>
      )}

      {/* Daftar Edit */}
      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-[var(--tkd-line)]">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar Pengurus ({semua.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {semua.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada pengurus.</div>
          ) : semua.map(p => (
            <details key={p.id} className="p-5 group">
              <summary className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  {p.fotoUrl ? (
                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[var(--tkd-primary-tint)] shrink-0">
                      <Image src={p.fotoUrl} alt={p.nama} fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-[var(--tkd-primary-dark)] flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.nama.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{p.nama}</p>
                    <p className="text-sm text-[var(--tkd-muted)]">{p.jabatan} — {p.periode}</p>
                    {p.parentId && (
                      <p className="text-xs text-[var(--tkd-primary)]">Atasan: {semua.find(x => x.id === p.parentId)?.nama}</p>
                    )}
                  </div>
                </div>
                <span className="text-xs text-[var(--tkd-primary)] group-open:hidden">Edit</span>
              </summary>
              <form action={updatePengurus.bind(null, p.id)} className="grid grid-cols-2 gap-3 mt-3 border-t pt-3">
                <div>
                  <label className="label-tkd !text-xs">Nama</label>
                  <input name="nama" defaultValue={p.nama} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Jabatan</label>
                  <input name="jabatan" defaultValue={p.jabatan} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Periode</label>
                  <input name="periode" defaultValue={p.periode} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Urutan</label>
                  <input name="urutan" type="number" defaultValue={p.urutan} className="input-tkd" />
                </div>
                <div>
                  <label className="label-tkd !text-xs">Atasan</label>
                  <select name="parentId" defaultValue={p.parentId ?? ""} className="input-tkd">
                    <option value="">— Tidak ada (root) —</option>
                    {semua.filter(x => x.id !== p.id).map(x => (
                      <option key={x.id} value={x.id}>{x.nama} – {x.jabatan}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-tkd !text-xs">Ganti Foto (kosongkan jika tidak berubah)</label>
                  <input
                    type="file"
                    name="foto"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="block text-xs text-[var(--tkd-muted)] file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)]"
                  />
                </div>
                <div className="col-span-2 flex gap-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan Perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      await deletePengurus(p.id)
                      return { success: true }
                    }}
                    prompt="Hapus pengurus ini?"
                    buttonClass="text-[var(--tkd-primary)] hover:text-[var(--tkd-primary-dark)] text-sm font-medium px-2"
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
    'ring-2 ring-[var(--tkd-gold)]',
    'ring-2 ring-[var(--tkd-primary-soft)]',
    'ring-2 ring-[var(--tkd-gold-light)]',
    'ring-2 ring-[var(--tkd-line)]',
    'ring-2 ring-[var(--tkd-line)]',
  ]
  const ringClass = ringColors[Math.min(level, ringColors.length - 1)]

  return (
    <div className="flex flex-col items-center relative z-10">
      <div className="flex flex-col items-center mb-2 z-10 bg-[var(--tkd-surface)]">
        {officer.fotoUrl ? (
          <div className={`relative w-16 h-16 rounded-full overflow-hidden bg-[var(--tkd-primary-tint)] shadow-md mb-1 ${ringClass}`}>
            <Image src={officer.fotoUrl} alt={officer.nama} fill className="object-cover" unoptimized />
          </div>
        ) : (
          <div className={`w-16 h-16 rounded-full bg-gradient-to-br from-[var(--tkd-primary)] to-[var(--tkd-primary-dark)] flex items-center justify-center text-white text-xl font-bold shadow-md mb-1 ${ringClass}`}>
            {officer.nama.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-center card-surface px-3 py-1 max-w-[120px]">
          <p className="text-xs font-bold text-[var(--tkd-ink)] truncate">{officer.nama}</p>
          <p className="text-xs text-[var(--tkd-primary)] font-medium truncate">{officer.jabatan}</p>
        </div>
      </div>
      {children.length > 0 && (
        <>
          <div className="w-px h-6 bg-[var(--tkd-gold)]" />
          <div className="flex items-start justify-center relative w-full">
            {children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-[var(--tkd-gold)]"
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
                    <div className="absolute top-0 h-px bg-[var(--tkd-gold)]"
                      style={{
                        left: i === 0 ? '50%' : '0',
                        right: i === children.length - 1 ? '50%' : '0',
                      }}
                    />
                  )}
                  <div className="relative w-full flex justify-center h-6">
                    <div className="w-px h-full bg-[var(--tkd-gold)] relative">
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
