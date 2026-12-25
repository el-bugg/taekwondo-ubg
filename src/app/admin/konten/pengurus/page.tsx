import prisma from '@/lib/prisma'
import Image from 'next/image'
import { saveOfficer, deleteOfficer } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import OrgChart from '@/components/OrgChart'
import { groupOfficersByPeriod } from '@/lib/officers'
import { UBG_FACULTIES, prodiLabel } from '@/lib/taekwondo'

export const metadata = { title: 'Kelola Pengurus' }

const JABATAN_PRESETS = ['Ketua Umum', 'Wakil Ketua', 'Sekretaris', 'Wakil Sekretaris', 'Bendahara', 'Wakil Bendahara', 'Koordinator Bidang', 'Anggota Bidang', 'Pembina', 'Pelatih']

export default async function KelolaPengurus({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const semua = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })
  const groups = groupOfficersByPeriod(semua)
  const periodeAktif = groups[0]?.periode ?? ''

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Pengurus</h1>
        <p className="mt-1 text-sm text-[var(--tkd-muted)]">
          Pengurus dikelompokkan per periode. Periode terbaru otomatis menjadi <strong>kepengurusan aktif</strong> di halaman Tentang, sedangkan periode lain masuk ke halaman arsip kepengurusan sebelumnya. Urutan bagan mengikuti jabatan: <strong>Ketua</strong> di atas, lalu <strong>Wakil Ketua/Sekretaris</strong>, <strong>Bendahara</strong>, dan <strong>bidang lain</strong> di tingkat keempat.
        </p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {params.error === 'instagram'
            ? 'Format Instagram tidak valid. Gunakan nama pengguna, misalnya @namaakun atau https://instagram.com/namaakun.'
            : params.error === 'jurusan'
              ? 'Program studi harus dipilih dari daftar program studi Universitas Bumigora.'
              : 'Nama, jabatan, dan periode wajib diisi.'}
        </div>
      )}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Data pengurus disimpan.</div>}

      <datalist id="jabatan-presets">
        {JABATAN_PRESETS.map(jabatan => <option key={jabatan} value={jabatan} />)}
      </datalist>
      <datalist id="periode-list">
        {groups.map(group => <option key={group.periode} value={group.periode} />)}
      </datalist>

      <details className="card-surface mb-6" open={semua.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah pengurus</summary>
        <form action={saveOfficer} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Nama</label>
            <input name="nama" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Jabatan</label>
            <input name="jabatan" required list="jabatan-presets" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Periode</label>
            <select name="periode" required defaultValue={periodeAktif || '__baru__'} className="input-tkd">
              {groups.map(group => (
                <option key={group.periode} value={group.periode}>{group.periode}</option>
              ))}
              <option value="__baru__">+ Periode baru…</option>
            </select>
            <input
              name="periodeBaru"
              placeholder="Isi jika memilih + Periode baru (contoh: 2026/2027)"
              className="input-tkd mt-2 text-sm"
            />
          </div>
          <div>
            <label className="label-tkd">NIM (opsional)</label>
            <input name="nim" maxLength={30} placeholder="Contoh: 2210115xxxx" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Program studi (opsional)</label>
            <select name="jurusan" defaultValue="" className="input-tkd">
              <option value="">— Pilih program studi —</option>
              {UBG_FACULTIES.map(faculty => (
                <optgroup key={faculty.name} label={faculty.name}>
                  {faculty.prodi.map(prodi => (
                    <option key={prodi} value={prodi}>{prodi}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="label-tkd">Instagram (opsional)</label>
            <input name="instagram" placeholder="@namaakun atau link profil" className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Urutan</label>
            <input name="urutan" type="number" defaultValue={0} className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Foto (opsional)</label>
            <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]" />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Foto tampil di kartu pengurus. Disarankan foto formal persegi atau potret.</p>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan pengurus</button>
          </div>
        </form>
      </details>

      {groups.length === 0 ? (
        <div className="card-surface p-8 text-center text-[var(--tkd-muted)]">Belum ada pengurus.</div>
      ) : groups.map((group, groupIndex) => {
        const isAktif = groupIndex === 0
        return (
          <div key={group.periode} className="card-surface mb-6 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tkd-line)] p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-[var(--tkd-ink)]">Periode {group.periode}</h2>
                {isAktif ? (
                  <span className="chip chip-maroon">Aktif · tampil di halaman Tentang</span>
                ) : (
                  <span className="chip chip-muted">Arsip · kepengurusan sebelumnya</span>
                )}
              </div>
              <span className="text-xs text-[var(--tkd-muted)]">{group.officers.length} pengurus</span>
            </div>

            <div className="border-b border-[var(--tkd-line)] p-5 sm:p-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--tkd-muted)]">Pratinjau organigram</p>
              <div className="overflow-x-auto">
                <OrgChart officers={group.officers} compact showPeriod={false} className="py-3" />
              </div>
            </div>

            <div className="divide-y divide-[var(--tkd-line)]">
              {group.officers.map(p => (
                <details key={p.id} className="p-5">
                  <summary className="flex cursor-pointer items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {p.fotoUrl ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--tkd-primary-tint)]">
                          <Image src={p.fotoUrl} alt={p.nama} fill className="object-cover" unoptimized />
                        </div>
                      ) : (
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--tkd-primary)] text-sm font-bold text-white">{p.nama.charAt(0)}</div>
                      )}
                      <div>
                        <p className="font-medium text-[var(--tkd-ink)]">{p.nama}</p>
                        <p className="text-sm text-[var(--tkd-muted)]">{p.jabatan}{p.jurusan ? ` · ${prodiLabel(p.jurusan)}` : ''}{p.nim ? ` · ${p.nim}` : ''}{!p.fotoUrl ? ' · belum ada foto' : ''}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
                  </summary>
                  <form action={saveOfficer} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                    <input type="hidden" name="id" value={p.id} />
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Nama</label>
                      <input name="nama" defaultValue={p.nama} required className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Jabatan</label>
                      <input name="jabatan" defaultValue={p.jabatan} list="jabatan-presets" required className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Periode</label>
                      <input name="periode" defaultValue={p.periode} list="periode-list" required className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Urutan</label>
                      <input name="urutan" type="number" defaultValue={p.urutan} className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">NIM (opsional)</label>
                      <input name="nim" defaultValue={p.nim ?? ''} maxLength={30} className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Program studi (opsional)</label>
                      <select name="jurusan" defaultValue={p.jurusan ?? ''} className="input-tkd !py-2 text-sm">
                        <option value="">— Pilih program studi —</option>
                        {UBG_FACULTIES.map(faculty => (
                          <optgroup key={faculty.name} label={faculty.name}>
                            {faculty.prodi.map(prodi => (
                              <option key={prodi} value={prodi}>{prodi}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Instagram (opsional)</label>
                      <input name="instagram" defaultValue={p.instagram ?? ''} placeholder="@namaakun atau link profil" className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Ganti foto (opsional)</label>
                      <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs text-[var(--tkd-muted)] file:mr-2 file:rounded-md file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--tkd-primary)]" />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                      <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                      <ConfirmButton
                        action={async () => {
                          'use server'
                          const data = new FormData()
                          data.set('id', p.id)
                          await deleteOfficer(data)
                          return { success: true }
                        }}
                        prompt={`Hapus pengurus ${p.nama}?`}
                        description="Foto terkait akan dihapus bila tidak dipakai di tempat lain."
                        successMessage="Pengurus dihapus"
                        buttonText="Hapus"
                        buttonClass="btn-outline btn-sm"
                      />
                    </div>
                  </form>
                </details>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
