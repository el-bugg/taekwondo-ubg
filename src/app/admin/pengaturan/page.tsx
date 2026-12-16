import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import {
  createAdmin, deleteAdmin, resetAdminPassword, saveSettings, toggleAdminActive, updateOwnAdminProfile,
} from '@/app/actions/admin'
import ConfirmButton from '@/components/ConfirmButton'
import { Activity, KeyRound, LogIn, ShieldAlert, ShieldCheck, UserPlus, Users } from 'lucide-react'

export const metadata = { title: 'Pengaturan' }

const errorMessages: Record<string, string> = {
  data: 'Data yang dikirim tidak lengkap atau tidak valid.',
  password: 'Password minimal 12 karakter dan harus berisi huruf serta angka.',
  maksimal: 'Jumlah admin sudah maksimal (3 akun). Nonaktifkan atau hapus akun lain terlebih dahulu.',
  email: 'Email tersebut sudah digunakan akun lain.',
  sendiri: 'Anda tidak dapat menonaktifkan atau menghapus akun sendiri.',
  terakhir: 'Harus ada minimal satu admin aktif.',
  invalid: 'Permintaan tidak valid.',
}

const okMessages: Record<string, string> = {
  simpan: 'Pengaturan situs disimpan.',
  admin: 'Admin baru ditambahkan. Password sementara wajib diganti saat login pertama.',
  reset: 'Password admin direset. Admin tersebut wajib mengganti password saat login berikutnya.',
  status: 'Status admin diperbarui.',
  hapus: 'Akun admin dihapus.',
  akun: 'Nama dan email login diperbarui. Gunakan email baru saat login berikutnya.',
}

type Field = { key: string; label: string; hint?: string; multiline?: boolean; rows?: number; placeholder?: string }

const identityFields: Field[] = [
  { key: 'site_name', label: 'Nama UKM', hint: 'Tampil di header, footer, dan judul halaman.' },
  { key: 'site_logo', label: 'Logo URL', hint: 'Gunakan /logo.jpg atau tautan gambar publik.' },
  { key: 'home_title', label: 'Judul utama beranda' },
  { key: 'home_accent', label: 'Judul aksen beranda', hint: 'Baris kedua berwarna emas.' },
  { key: 'home_tagline', label: 'Pengantar beranda', multiline: true, rows: 3 },
  { key: 'footer_description', label: 'Ringkasan UKM di footer', multiline: true, rows: 3 },
  { key: 'tahun_berdiri', label: 'Tahun berdiri', placeholder: '2012' },
]

const aboutFields: Field[] = [
  { key: 'about_intro', label: 'Pengantar halaman Tentang', multiline: true, rows: 2 },
  { key: 'history_text', label: 'Sejarah UKM', multiline: true, rows: 4 },
  { key: 'vision_text', label: 'Visi', multiline: true, rows: 3 },
  { key: 'mission_text', label: 'Misi', multiline: true, rows: 4, hint: 'Satu butir misi per baris.' },
]

const contactFields: Field[] = [
  { key: 'contact_email', label: 'Email resmi', placeholder: 'email@contoh.com' },
  { key: 'contact_address', label: 'Alamat sekretariat / lokasi latihan', multiline: true, rows: 3 },
  { key: 'contact_instagram', label: 'Instagram', hint: 'Isi @nama_akun atau tautan lengkap.' },
  { key: 'carrd_url', label: 'Tautan resmi (Carrd)', placeholder: 'https://taekwondoubg.carrd.co/' },
  { key: 'maps_url', label: 'Tautan Google Maps', hint: 'Dipakai untuk tombol buka lokasi.' },
  { key: 'map_embed_url', label: 'URL embed peta', hint: 'Opsional. Jika kosong, peta dibuat dari alamat.' },
  { key: 'wa_channel', label: 'Kanal WhatsApp', hint: 'Kanal resmi untuk pengumuman. Bukan nomor pribadi.' },
]

const registrationFields: Field[] = [
  { key: 'treasurer_name', label: 'Nama bendahara', placeholder: 'Bendahara UKM Taekwondo UBG' },
  { key: 'treasurer_wa', label: 'WhatsApp bendahara', hint: 'Hanya ditampilkan setelah pengunjung mengirim formulir pendaftaran. Gunakan format 628xxxxxxxxxx.' },
  { key: 'registration_note', label: 'Catatan pendaftaran', multiline: true, rows: 3, hint: 'Tampil di halaman sukses pendaftaran, misalnya nominal iuran atau instruksi pembayaran.' },
  { key: 'rain_plan', label: 'Rencana latihan saat hujan', multiline: true, rows: 3 },
]

export default async function PengaturanPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const [session, rows, admins, logs, loginLogs] = await Promise.all([
    auth(),
    prisma.siteSetting.findMany(),
    prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
    prisma.activityLog.findMany({
      where: { aksi: { notIn: ['LOGIN', 'LOGIN_GAGAL'] } },
      orderBy: { waktu: 'desc' },
      take: 15,
      include: { user: { select: { nama: true } } },
    }),
    prisma.activityLog.findMany({
      where: { aksi: { in: ['LOGIN', 'LOGIN_GAGAL'] } },
      orderBy: { waktu: 'desc' },
      take: 25,
    }),
  ])
  const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]))
  const adminId = session?.user?.id

  const renderFields = (fields: Field[]) => fields.map(({ key, label, hint, multiline, rows: fieldRows, placeholder }) => (
    <div key={key}>
      <label htmlFor={key} className="label-tkd">{label}</label>
      {multiline ? (
        <textarea id={key} name={key} rows={fieldRows ?? 3} defaultValue={values[key] ?? ''} className="input-tkd" placeholder={placeholder} />
      ) : (
        <input id={key} name={key} type="text" defaultValue={values[key] ?? ''} className="input-tkd" placeholder={placeholder} />
      )}
      {hint && <p className="mt-1 text-xs text-[var(--tkd-muted)]">{hint}</p>}
    </div>
  ))

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Pengaturan Situs</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Identitas, kontak, teks halaman publik, pendaftaran, dan akun admin.</p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {errorMessages[params.error] ?? 'Terjadi kesalahan.'}
        </div>
      )}
      {params.ok && (
        <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">
          {okMessages[params.ok] ?? 'Perubahan disimpan.'}
        </div>
      )}

      <form action={saveSettings} className="space-y-6">
        <section className="card-surface space-y-5 p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--tkd-ink)]">Identitas &amp; beranda</h2>
            <p className="text-sm text-[var(--tkd-muted)]">Isi informasi yang sudah dikonfirmasi pengurus.</p>
          </div>
          {renderFields(identityFields)}
        </section>

        <section className="card-surface space-y-5 p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--tkd-ink)]">Halaman Tentang</h2>
            <p className="text-sm text-[var(--tkd-muted)]">Sejarah, visi, dan misi yang tampil di halaman Tentang.</p>
          </div>
          {renderFields(aboutFields)}
        </section>

        <section className="card-surface space-y-5 p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--tkd-ink)]">Kontak &amp; tautan resmi</h2>
            <p className="text-sm text-[var(--tkd-muted)]">Nomor WhatsApp pribadi sengaja tidak dipublikasikan.</p>
          </div>
          {renderFields(contactFields)}
        </section>

        <section className="card-surface space-y-5 p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--tkd-ink)]">Pendaftaran &amp; latihan</h2>
            <p className="text-sm text-[var(--tkd-muted)]">WhatsApp bendahara hanya muncul setelah formulir pendaftaran terkirim.</p>
          </div>
          {renderFields(registrationFields)}
        </section>

        <button type="submit" className="btn-primary">Simpan pengaturan</button>
      </form>

      <section className="card-surface mt-8 p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--tkd-ink)]"><Users className="h-5 w-5 text-[var(--tkd-primary)]" /> Akun admin</h2>
            <p className="text-sm text-[var(--tkd-muted)]">{admins.length} dari maksimal 3 akun. Admin baru wajib mengganti password saat login pertama.</p>
          </div>
        </div>

        <div className="space-y-3">
          {admins.map(admin => (
            <div key={admin.id} className="rounded-xl border border-[var(--tkd-line)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[var(--tkd-ink)]">{admin.nama}</p>
                    {admin.id === adminId && <span className="chip chip-maroon">Anda</span>}
                    <span className={admin.isActive ? 'chip chip-gold' : 'chip chip-muted'}>{admin.isActive ? 'Aktif' : 'Nonaktif'}</span>
                    {admin.mustChangePassword && <span className="chip chip-muted">Wajib ganti password</span>}
                  </div>
                  <p className="mt-1 text-sm text-[var(--tkd-muted)]">{admin.email}</p>
                  <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">
                    Login terakhir: {admin.lastLoginAt ? admin.lastLoginAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'belum pernah'}
                  </p>
                </div>
                {admin.id !== adminId && (
                  <div className="flex flex-wrap items-center gap-2">
                    <form action={toggleAdminActive}>
                      <input type="hidden" name="id" value={admin.id} />
                      <button type="submit" className="btn-outline btn-sm">
                        {admin.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </form>
                    <ConfirmButton
                      action={async () => {
                        'use server'
                        const data = new FormData()
                        data.set('id', admin.id)
                        await deleteAdmin(data)
                        return { success: true }
                      }}
                      prompt={`Hapus admin ${admin.nama}?`}
                      description="Akun tidak dapat dipulihkan. Pastikan masih ada admin lain yang aktif."
                      successMessage="Admin dihapus"
                      buttonClass="btn-outline btn-sm"
                      buttonText="Hapus"
                    />
                  </div>
                )}
              </div>

              <details className="mt-3">
                <summary className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--tkd-primary)]">
                  <KeyRound className="h-3.5 w-3.5" /> Reset password
                </summary>
                <form action={resetAdminPassword} className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
                  <input type="hidden" name="id" value={admin.id} />
                  <div className="flex-1">
                    <label className="label-tkd !mb-1 !text-xs">Password baru (min. 12 karakter, huruf + angka)</label>
                    <input name="password" type="password" minLength={12} required className="input-tkd !py-2 text-sm" autoComplete="new-password" />
                  </div>
                  <button type="submit" className="btn-primary btn-sm">Reset</button>
                </form>
              </details>

              {admin.id === adminId && (
                <details className="mt-3">
                  <summary className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--tkd-primary)]">
                    Ubah nama / email login
                  </summary>
                  <form action={updateOwnAdminProfile} className="mt-2 grid gap-2 sm:grid-cols-2">
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Nama</label>
                      <input name="nama" defaultValue={admin.nama} required className="input-tkd !py-2 text-sm" />
                    </div>
                    <div>
                      <label className="label-tkd !mb-1 !text-xs">Email login</label>
                      <input name="email" type="email" defaultValue={admin.email} required className="input-tkd !py-2 text-sm" />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                      <button type="submit" className="btn-primary btn-sm">Simpan akun</button>
                      <p className="text-xs text-[var(--tkd-muted)]">Email ini dipakai untuk login berikutnya. Password tidak berubah.</p>
                    </div>
                  </form>
                </details>
              )}
            </div>
          ))}
        </div>

        {admins.length < 3 && (
          <form action={createAdmin} className="mt-5 space-y-3 rounded-xl border border-dashed border-[var(--tkd-line)] p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--tkd-ink)]"><UserPlus className="h-4 w-4 text-[var(--tkd-primary)]" /> Tambah admin</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label-tkd !mb-1 !text-xs">Nama</label>
                <input name="nama" required className="input-tkd !py-2 text-sm" />
              </div>
              <div>
                <label className="label-tkd !mb-1 !text-xs">Email</label>
                <input name="email" type="email" required className="input-tkd !py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="label-tkd !mb-1 !text-xs">Password sementara (min. 12 karakter, huruf + angka)</label>
              <input name="password" type="password" minLength={12} required className="input-tkd !py-2 text-sm" autoComplete="new-password" />
            </div>
            <button type="submit" className="btn-primary btn-sm">Tambah admin</button>
          </form>
        )}
      </section>

      <section className="card-surface mt-8 overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--tkd-ink)]"><LogIn className="h-5 w-5 text-[var(--tkd-primary)]" /> Riwayat login admin</h2>
          <p className="text-sm text-[var(--tkd-muted)]">25 percobaan login terakhir (berhasil dan gagal), lengkap dengan IP dan perangkat.</p>
        </div>
        {loginLogs.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--tkd-muted)]">Belum ada riwayat login.</div>
        ) : (
          <ul className="divide-y divide-[var(--tkd-line)]">
            {loginLogs.map(log => {
              const success = log.aksi === 'LOGIN'
              return (
                <li key={log.id} className="flex items-start gap-3 px-5 py-3">
                  {success ? (
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8E2F27]" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={success ? 'chip chip-gold' : 'chip chip-maroon'}>{success ? 'Berhasil' : 'Gagal'}</span>
                      <span className="text-sm text-[var(--tkd-ink)]">{success ? 'Login berhasil' : 'Login gagal'}</span>
                    </div>
                    <p className="mt-1 break-words text-xs text-[var(--tkd-muted)]">{log.detail}</p>
                    <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">
                      {log.waktu.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="card-surface mt-8 overflow-hidden">
        <div className="border-b border-[var(--tkd-line)] p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--tkd-ink)]"><Activity className="h-5 w-5 text-[var(--tkd-primary)]" /> Log aktivitas</h2>
          <p className="text-sm text-[var(--tkd-muted)]">15 aktivitas terakhir admin selain login.</p>
        </div>
        {logs.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--tkd-muted)]">Belum ada aktivitas.</div>
        ) : (
          <ul className="divide-y divide-[var(--tkd-line)]">
            {logs.map(log => (
              <li key={log.id} className="flex items-start gap-3 px-5 py-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
                <div className="min-w-0">
                  <p className="text-sm text-[var(--tkd-ink)]">{log.aksi.replaceAll('_', ' ').toLowerCase()}</p>
                  <p className="text-xs text-[var(--tkd-muted)]">
                    {log.waktu.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {log.user?.nama ? ` · ${log.user.nama}` : ''}
                    {log.detail ? ` · ${log.detail}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
