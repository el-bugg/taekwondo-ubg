import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import PageHero from '@/components/PageHero'

async function submitForm(formData: FormData) {
  'use server'

  const nama = formData.get('nama') as string
  const nim = formData.get('nim') as string
  const fakultas = formData.get('fakultas') as string
  const prodi = formData.get('prodi') as string
  const angkatan = formData.get('angkatan') as string
  const noWa = formData.get('noWa') as string
  const email = formData.get('email') as string
  const sabukSaatIni = formData.get('sabukSaatIni') as string
  const alasan = formData.get('alasan') as string

  await prisma.registration.create({
    data: { nama, nim, fakultas, prodi, angkatan, noWa, email, sabukSaatIni, alasan }
  })

  redirect('/daftar?success=1')
}

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm text-[var(--tkd-ink)] outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'
const labelClass = 'mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]'

export default async function Daftar({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>
}) {
  const { success } = await searchParams

  return (
    <div>
      <PageHero
        label="Pendaftaran"
        title="Gabung Taekwondo UBG"
        description="Isi formulir berikut. Pengurus akan menghubungi Anda untuk jadwal latihan pertama."
      />

      <section className="section-shell">
        <div className="container-tkd max-w-2xl">
          {success ? (
            <div className="card-surface p-8 text-center sm:p-12">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h2 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">Pendaftaran diterima</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--tkd-muted)]">
                Terima kasih! Data Anda sudah kami terima. Admin akan segera menghubungi melalui WhatsApp atau email.
              </p>
            </div>
          ) : (
            <form action={submitForm} className="card-surface space-y-5 p-6 sm:p-8">
              <div>
                <label htmlFor="nama" className={labelClass}>Nama lengkap</label>
                <input required id="nama" type="text" name="nama" className={inputClass} placeholder="Nama sesuai KTM" />
              </div>
              <div>
                <label htmlFor="nim" className={labelClass}>NIM</label>
                <input required id="nim" type="text" name="nim" className={inputClass} placeholder="Nomor Induk Mahasiswa" />
              </div>
              <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input required id="email" type="email" name="email" className={inputClass} placeholder="email@contoh.com" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fakultas" className={labelClass}>Fakultas</label>
                  <select required id="fakultas" name="fakultas" className={inputClass}>
                    <option value="">Pilih fakultas</option>
                    <option value="Teknik">Teknik</option>
                    <option value="Ilmu Komputer">Ilmu Komputer</option>
                    <option value="Ekonomi dan Bisnis">Ekonomi dan Bisnis</option>
                    <option value="Desain">Desain</option>
                    <option value="Kesehatan">Kesehatan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prodi" className={labelClass}>Program studi</label>
                  <select required id="prodi" name="prodi" className={inputClass}>
                    <option value="">Pilih program studi</option>
                    <option value="Teknik Informatika">Teknik Informatika</option>
                    <option value="Sistem Informasi">Sistem Informasi</option>
                    <option value="Manajemen">Manajemen</option>
                    <option value="Akuntansi">Akuntansi</option>
                    <option value="Desain Komunikasi Visual">Desain Komunikasi Visual</option>
                    <option value="Farmasi">Farmasi</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="angkatan" className={labelClass}>Angkatan</label>
                  <input required id="angkatan" type="text" name="angkatan" className={inputClass} placeholder="Contoh: 2025" />
                </div>
                <div>
                  <label htmlFor="noWa" className={labelClass}>No WhatsApp</label>
                  <input required id="noWa" type="text" name="noWa" className={inputClass} placeholder="08xxxxxxxxxx" />
                </div>
              </div>
              <div>
                <label htmlFor="sabukSaatIni" className={labelClass}>Sabuk saat ini</label>
                <select id="sabukSaatIni" name="sabukSaatIni" className={inputClass}>
                  <option value="Putih">Putih</option>
                  <option value="Kuning">Kuning</option>
                  <option value="Hijau">Hijau</option>
                  <option value="Biru">Biru</option>
                  <option value="Merah">Merah</option>
                  <option value="Hitam">Hitam</option>
                </select>
              </div>
              <div>
                <label htmlFor="alasan" className={labelClass}>Alasan bergabung</label>
                <textarea required id="alasan" name="alasan" rows={4} className={inputClass} placeholder="Ceritakan singkat alasan Anda bergabung"></textarea>
              </div>
              <button type="submit" className="btn-primary w-full">Kirim pendaftaran</button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}
