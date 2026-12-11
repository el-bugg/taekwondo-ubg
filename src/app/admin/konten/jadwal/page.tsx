import prisma from '@/lib/prisma'
import { saveSchedule, deleteSchedule } from '@/app/actions/admin'
import ConfirmButton from '@/components/ConfirmButton'

export const metadata = { title: 'Kelola Jadwal' }

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

export default async function KelolaJadwal({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const jadwal = await prisma.trainingSchedule.findMany()
  const sorted = [...jadwal].sort((a, b) => DAYS.indexOf(a.hari) - DAYS.indexOf(b.hari))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Jadwal Latihan</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Jadwal rutin mingguan yang tampil di beranda dan halaman Jadwal.</p>
      </div>

      {params.error && <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">Hari, jam mulai, jam selesai, dan lokasi wajib diisi.</div>}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Jadwal disimpan.</div>}

      <details className="card-surface mb-6" open={jadwal.length === 0}>
        <summary className="cursor-pointer p-5 font-bold text-[var(--tkd-ink)]">Tambah jadwal</summary>
        <form action={saveSchedule} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Hari</label>
            <select name="hari" className="input-tkd">
              {DAYS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label-tkd">Lokasi</label>
            <input name="lokasi" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Jam mulai</label>
            <input name="jamMulai" type="time" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Jam selesai</label>
            <input name="jamSelesai" type="time" required className="input-tkd" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Keterangan (opsional)</label>
            <input name="keterangan" className="input-tkd" placeholder="Contoh: Latihan bersama" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Simpan jadwal</button>
          </div>
        </form>
      </details>

      <div className="card-surface overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="font-bold text-[var(--tkd-ink)]">Daftar jadwal ({jadwal.length})</h2>
        </div>
        <div className="divide-y divide-[var(--tkd-line)]">
          {jadwal.length === 0 ? (
            <div className="p-8 text-center text-[var(--tkd-muted)]">Belum ada jadwal. Tambahkan di atas.</div>
          ) : sorted.map(j => (
            <details key={j.id} className="p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-[var(--tkd-ink)]">{j.hari} — {j.jamMulai}–{j.jamSelesai}</p>
                  <p className="text-sm text-[var(--tkd-muted)]">{j.lokasi}{j.keterangan ? ` · ${j.keterangan}` : ''}</p>
                </div>
                <span className="text-xs font-medium text-[var(--tkd-primary)]">Edit</span>
              </summary>
              <form action={saveSchedule} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={j.id} />
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Hari</label>
                  <select name="hari" defaultValue={j.hari} className="input-tkd !py-2 text-sm">
                    {DAYS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Lokasi</label>
                  <input name="lokasi" defaultValue={j.lokasi} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Jam mulai</label>
                  <input name="jamMulai" type="time" defaultValue={j.jamMulai} required className="input-tkd !py-2 text-sm" />
                </div>
                <div>
                  <label className="label-tkd !mb-1 !text-xs">Jam selesai</label>
                  <input name="jamSelesai" type="time" defaultValue={j.jamSelesai} required className="input-tkd !py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-tkd !mb-1 !text-xs">Keterangan</label>
                  <input name="keterangan" defaultValue={j.keterangan ?? ''} className="input-tkd !py-2 text-sm" />
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      const data = new FormData()
                      data.set('id', j.id)
                      await deleteSchedule(data)
                      return { success: true }
                    }}
                    prompt={`Hapus jadwal ${j.hari}?`}
                    successMessage="Jadwal dihapus"
                    buttonText="Hapus"
                    buttonClass="btn-outline btn-sm"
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
