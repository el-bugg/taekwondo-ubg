import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import {
  beginTotpSetup, confirmTotpSetup, createAdmin, deleteAdmin, disableTotp, dismissOtpBackupCodes,
  resetAdminPassword, saveSettings, toggleAdminActive, updateOwnAdminProfile,
} from '@/app/actions/admin'
import ConfirmButton from '@/components/ConfirmButton'
import PasswordInput from '@/components/PasswordInput'
import QRCode from 'qrcode'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { otpauthUrl, parseBackupCodeHashes } from '@/lib/totp'
import { pruneOldLogsIfDue } from '@/lib/cleanup'
import { Activity, KeyRound, LogIn, Pencil, Save, ShieldAlert, ShieldCheck, Smartphone, UserPlus, Users } from 'lucide-react'
import {
  contactAddress, defaultContact, defaultOfficialLinks, defaultRegistrationIntro, defaultRegistrationNote,
} from '@/lib/site-setting-values'

export const metadata = { title: 'Pengaturan' }

const errorMessages: Record<string, string> = {
  data: 'Data yang dikirim tidak lengkap atau tidak valid.',
  password: 'Password minimal 12 karakter dan harus berisi huruf serta angka.',
  maksimal: 'Jumlah admin sudah maksimal (3 akun). Nonaktifkan atau hapus akun lain terlebih dahulu.',
  email: 'Email tersebut sudah digunakan akun lain.',
  sendiri: 'Anda tidak dapat menonaktifkan atau menghapus akun sendiri.',
  terakhir: 'Harus ada minimal satu admin aktif.',
  invalid: 'Permintaan tidak valid.',
  otp: 'Kode OTP tidak valid atau sudah kedaluwarsa. Periksa jam di HP lalu coba kode terbaru.',
  otp_aktif: 'Kunci 2 langkah (OTP) sudah aktif.',
  otp_password: 'Password saat ini salah. Kunci 2 langkah tidak dimatikan.',
}

const okMessages: Record<string, string> = {
  simpan: 'Pengaturan situs disimpan.',
  admin: 'Admin baru ditambahkan. Password sementara wajib diganti saat login pertama.',
  reset: 'Password admin direset. Admin tersebut wajib mengganti password saat login berikutnya.',
  status: 'Status admin diperbarui.',
  hapus: 'Akun admin dihapus.',
  akun: 'Nama dan email login diperbarui. Gunakan email baru saat login berikutnya.',
  otp: 'Kunci 2 langkah (OTP) aktif. Simpan kode cadangan di bawah sekarang sebelum menutup halaman.',
  otp_saved: 'Kode cadangan ditutup. Pastikan Anda sudah menyalinnya ke tempat aman.',
  otp_off: 'Kunci 2 langkah (OTP) dimatikan.',
}

type Field = { key: string; label: string; hint?: string; multiline?: boolean; rows?: number; placeholder?: string; optional?: boolean }

const identityFields: Field[] = [
  { key: 'site_name', label: 'Nama UKM', hint: 'Tampil di header, footer, dan judul halaman.' },
  { key: 'site_logo', label: 'Logo URL', hint: 'Gunakan /logo.jpg atau tautan gambar publik.' },
  { key: 'home_title', label: 'Slogan beranda — baris pertama', hint: 'Tampil sebagai judul besar di beranda, misalnya "Taekwondo UBG,".' },
  { key: 'home_accent', label: 'Slogan beranda — baris kedua', hint: 'Baris kedua berwarna emas, misalnya "GO FIGHT".' },
  { key: 'home_tagline', label: 'Pengantar beranda', multiline: true, rows: 3 },
  { key: 'footer_description', label: 'Ringkasan UKM di footer', multiline: true, rows: 3 },
  { key: 'tahun_berdiri', label: 'Tahun berdiri', placeholder: '2012' },
  { key: 'member_count', label: 'Jumlah anggota tercatat', placeholder: '50', hint: 'Otomatis mengikuti jumlah data di menu Konten → Anggota. Isian manual ini hanya dipakai jika data anggota masih kosong.' },
]

const aboutFields: Field[] = [
  { key: 'about_intro', label: 'Pengantar halaman Tentang', multiline: true, rows: 2 },
  { key: 'history_text', label: 'Sejarah UKM', multiline: true, rows: 4 },
  { key: 'vision_text', label: 'Visi', multiline: true, rows: 3 },
  { key: 'mission_text', label: 'Misi', multiline: true, rows: 4, hint: 'Satu butir misi per baris.' },
]

const contactFields: Field[] = [
  { key: 'contact_email', label: 'Email resmi', placeholder: 'email@contoh.com', hint: 'Jika dikosongkan, dipakai email bawaan taekwondoubg@gmail.com.' },
  { key: 'contact_address', label: 'Alamat sekretariat / lokasi latihan', multiline: true, rows: 3, hint: 'Jika dikosongkan, dipakai alamat bawaan Lapangan Universitas Bumigora, Mataram.' },
  { key: 'contact_instagram', label: 'Instagram', hint: 'Isi @nama_akun atau tautan lengkap.', optional: true },
  { key: 'carrd_url', label: 'Tautan resmi (Carrd)', placeholder: 'https://taekwondoubg.carrd.co/' },
  { key: 'maps_url', label: 'Tautan Google Maps', hint: 'Dipakai untuk tombol buka lokasi.' },
  { key: 'map_embed_url', label: 'URL embed peta', hint: 'Opsional. Jika kosong, peta dibuat otomatis dari alamat.', optional: true },
  { key: 'wa_channel', label: 'Kanal WhatsApp', hint: 'Kanal resmi untuk pengumuman. Bukan nomor pribadi.' },
]

const registrationFields: Field[] = [
  { key: 'treasurer_name_1', label: 'Nama bendahara 1', placeholder: 'Bendahara 1' },
  { key: 'treasurer_wa_1', label: 'WhatsApp bendahara 1', hint: 'Hanya ditampilkan setelah pengunjung mengirim formulir pendaftaran. Gunakan format 628xxxxxxxxxx. Jika dikosongkan, dipakai nomor bawaan +62 877-5430-1441.' },
  { key: 'treasurer_name_2', label: 'Nama bendahara 2', placeholder: 'Bendahara 2' },
  { key: 'treasurer_wa_2', label: 'WhatsApp bendahara 2', hint: 'Hanya ditampilkan setelah pengunjung mengirim formulir pendaftaran. Gunakan format 628xxxxxxxxxx. Jika dikosongkan, dipakai nomor bawaan +62 823-4171-4531.' },
  { key: 'registration_intro', label: 'Catatan singkat di formulir', multiline: true, rows: 2, hint: 'Tampil di atas formulir pendaftaran. Sebaiknya berupa info netral, bukan rincian tagihan. Jika dikosongkan, dipakai catatan bawaan.' },
  { key: 'registration_note', label: 'Catatan setelah pendaftaran terkirim', multiline: true, rows: 3, hint: 'Tampil di halaman sukses setelah formulir terkirim, misalnya rincian iuran dan langkah pembayaran. Jika dikosongkan, dipakai catatan bawaan (pendaftaran Rp30.000 termasuk kas bulan pertama, kas Rp5.000 per minggu).' },
]

type SettingsSection = { id: string; title: string; description: string; fields: Field[] }

const settingsSections: SettingsSection[] = [
  { id: 'identitas', title: 'Identitas & beranda', description: 'Isi informasi yang sudah dikonfirmasi pengurus.', fields: identityFields },
  { id: 'tentang', title: 'Halaman Tentang', description: 'Sejarah, visi, dan misi yang tampil di halaman Tentang.', fields: aboutFields },
  { id: 'kontak', title: 'Kontak & tautan resmi', description: 'Nomor WhatsApp pribadi sengaja tidak dipublikasikan.', fields: contactFields },
  { id: 'pendaftaran', title: 'Pendaftaran & latihan', description: 'WhatsApp bendahara hanya muncul setelah formulir pendaftaran terkirim.', fields: registrationFields },
]

export default async function PengaturanPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; otp?: string; edit?: string }>
}) {
  const params = await searchParams
  const editingSection = settingsSections.find(section => section.id === params.edit) ?? null
  await pruneOldLogsIfDue()
  const [session, rows, admins, logs, loginLogs, cookieStore, memberTotal] = await Promise.all([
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
    cookies(),
    prisma.member.count(),
  ])
  const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]))
  const fallbackValues: Record<string, string> = {
    site_name: 'Taekwondo UBG',
    site_logo: '/logo.jpg',
    home_title: 'Taekwondo UBG,',
    home_accent: 'GO FIGHT',
    home_tagline: 'Pusat informasi resmi UKM Taekwondo Universitas Bumigora: jadwal latihan, prestasi, berita, dan pendaftaran anggota baru.',
    footer_description: 'Unit Kegiatan Mahasiswa Taekwondo Universitas Bumigora. Informasi latihan, prestasi, berita, dan pendaftaran anggota.',
    tahun_berdiri: '2012',
    about_intro: 'Sejarah, visi misi, dan struktur pengurus organisasi UKM.',
    history_text: 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.',
    vision_text: 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.',
    mission_text: 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.',
    contact_email: defaultContact.email,
    contact_address: defaultContact.address,
    carrd_url: defaultOfficialLinks.carrd,
    maps_url: defaultOfficialLinks.maps,
    wa_channel: defaultOfficialLinks.waChannel,
    treasurer_name_1: 'Bendahara 1',
    treasurer_wa_1: '6287754301441',
    treasurer_name_2: 'Bendahara 2',
    treasurer_wa_2: '6282341714531',
    registration_intro: defaultRegistrationIntro,
    registration_note: defaultRegistrationNote,
  }
  const displayValue = (key: string) => {
    const stored = values[key]?.trim() ?? ''
    if (key === 'contact_address') return contactAddress(values)
    if (key === 'member_count' && memberTotal > 0) return String(memberTotal)
    return stored || fallbackValues[key] || ''
  }
  const isFallback = (field: Field) => {
    const stored = values[field.key]?.trim() ?? ''
    if (!stored) return Boolean(fallbackValues[field.key])
    return false
  }
  const isAutoMembers = (field: Field) => field.key === 'member_count' && memberTotal > 0
  const adminId = session?.user?.id
  const me = admins.find(admin => admin.id === adminId)
  const backupCodeHashes = parseBackupCodeHashes(me?.totpBackupCodes ?? null)
  let backupCodesShown: string[] = []
  if (me?.totpEnabled) {
    try {
      const parsed = JSON.parse(cookieStore.get('otp_backup_once')?.value ?? '[]')
      if (Array.isArray(parsed)) backupCodesShown = parsed.filter((item): item is string => typeof item === 'string')
    } catch {
      backupCodesShown = []
    }
  }
  let otpQr: string | null = null
  if (me && !me.totpEnabled && me.totpSecret) {
    try {
      otpQr = await QRCode.toDataURL(otpauthUrl(me.totpSecret, me.email), { width: 240, margin: 1 })
    } catch {
      otpQr = null
    }
  }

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
        <p className="mt-1 text-[var(--tkd-muted)]">Identitas, kontak, teks halaman publik, pendaftaran, dan akun admin. Teks hanya bisa diubah setelah menekan tombol Edit di tiap bagian.</p>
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

      <div className="mb-5 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--tkd-muted)]">
        Nilai di bawah adalah nilai yang sedang aktif di website publik. Field yang kosong di database tetap tampil di website memakai nilai bawaan, sehingga ditandai <strong>Memakai nilai bawaan</strong>.
      </div>

      {editingSection ? (
        <section id={editingSection.id} className="card-surface scroll-mt-24 space-y-5 p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--tkd-ink)]">{editingSection.title}</h2>
            <p className="mt-1 text-sm text-[var(--tkd-muted)]">{editingSection.description}</p>
          </div>
          <form action={saveSettings} className="space-y-5">
            {renderFields(editingSection.fields)}
            <p className="text-xs text-[var(--tkd-muted)]">Kolom yang dibiarkan kosong akan tetap memakai nilai bawaan bila tersedia.</p>
            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--tkd-line)] pt-5">
              <button type="submit" className="btn-primary btn-sm">
                <Save className="h-4 w-4" /> Simpan
              </button>
              <Link href="/admin/pengaturan" className="btn-outline btn-sm">Batal</Link>
              <p className="text-xs text-[var(--tkd-muted)]">Perubahan baru tersimpan setelah tombol Simpan diklik.</p>
            </div>
          </form>
        </section>
      ) : (
        <div className="space-y-4">
          {settingsSections.map(section => (
            <section key={section.id} id={section.id} className="card-surface scroll-mt-24 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--tkd-ink)]">{section.title}</h2>
                  <p className="mt-1 text-sm text-[var(--tkd-muted)]">{section.description}</p>
                </div>
                <Link href={`/admin/pengaturan?edit=${section.id}#${section.id}`} className="btn-outline btn-sm">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Link>
              </div>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {section.fields.map(field => {
                  const effective = displayValue(field.key)
                  return (
                    <div key={field.key} className={field.multiline ? 'sm:col-span-2' : undefined}>
                      <dt className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--tkd-muted)]">
                        {field.label}
                        {isAutoMembers(field) && <span className="chip chip-gold normal-case tracking-normal">Otomatis dari Data Anggota</span>}
                        {isFallback(field) && <span className="chip chip-muted normal-case tracking-normal">Memakai nilai bawaan</span>}
                      </dt>
                      <dd className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--tkd-ink)]">
                        {effective
                          ? effective
                          : <span className="italic text-[var(--tkd-muted)]">{field.optional ? 'Opsional — belum diisi' : 'Belum diisi'}</span>}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </section>
          ))}
        </div>
      )}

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
                    {admin.totpEnabled && <span className="chip chip-gold">OTP aktif</span>}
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
                    <PasswordInput name="password" minLength={12} required className="input-tkd !py-2 text-sm" autoComplete="new-password" />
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
          <details className="mt-5 rounded-xl border border-dashed border-[var(--tkd-line)] p-4">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--tkd-ink)]"><UserPlus className="h-4 w-4 text-[var(--tkd-primary)]" /> Tambah admin</summary>
            <form action={createAdmin} className="mt-4 space-y-3">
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
                <PasswordInput name="password" minLength={12} required className="input-tkd !py-2 text-sm" autoComplete="new-password" />
              </div>
              <button type="submit" className="btn-primary btn-sm">Tambah admin</button>
            </form>
          </details>
        )}
      </section>

      <section id="otp" className="card-surface mt-8 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--tkd-ink)]">
              <Smartphone className="h-5 w-5 text-[var(--tkd-primary)]" /> Kunci 2 langkah (OTP)
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--tkd-muted)]">
              Setelah aktif, login akun admin ini memerlukan kode 6 digit dari aplikasi autentikator (Google Authenticator, Authy, atau Microsoft Authenticator) selain password.
            </p>
          </div>
          <span className={me?.totpEnabled ? 'chip chip-gold' : 'chip chip-muted'}>
            {me?.totpEnabled ? 'Aktif' : 'Belum aktif'}
          </span>
        </div>

        {me?.totpEnabled ? (
          <div className="mt-5 space-y-4">
            <p className="rounded-xl border border-[var(--tkd-line)] bg-white/70 p-4 text-sm leading-relaxed text-[var(--tkd-muted)]">
              Kunci 2 langkah aktif untuk akun ini. Kode cadangan tersisa: <strong className="text-[var(--tkd-ink)]">{backupCodeHashes.length} dari 8</strong>.
              Jika HP atau aplikasi autentikator hilang, reset password admin lewat environment Render atau lewat OTP email di halaman lupa password akan mematikan OTP sekaligus.
            </p>

            {backupCodesShown.length > 0 && (
              <div className="rounded-2xl border border-[#F0D9C4] bg-[#FBF4EE] p-5">
                <p className="text-sm font-semibold text-[#8A4B1F]">Simpan kode cadangan ini sekarang</p>
                <p className="mt-1 text-xs leading-relaxed text-[#8A4B1F]">
                  Setiap kode hanya bisa dipakai satu kali jika aplikasi autentikator tidak tersedia. Kode ini tidak akan ditampilkan lagi setelah jendela ini ditutup.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {backupCodesShown.map(code => (
                    <code key={code} className="rounded-lg border border-[#E8D2BD] bg-white px-3 py-2 text-center font-mono text-sm font-semibold tracking-wider text-[var(--tkd-ink)]">{code}</code>
                  ))}
                </div>
                <form action={dismissOtpBackupCodes} className="mt-4">
                  <button type="submit" className="btn-primary btn-sm">Saya sudah menyimpan kode cadangan</button>
                </form>
              </div>
            )}

            <details className="rounded-xl border border-[var(--tkd-line)] p-4">
              <summary className="cursor-pointer text-sm font-medium text-[var(--tkd-primary)]">Matikan kunci 2 langkah</summary>
              <form action={disableTotp} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="otp-disable-password" className="label-tkd !mb-1 !text-xs">Konfirmasi password saat ini</label>
                  <PasswordInput id="otp-disable-password" name="password" required className="input-tkd !py-2 text-sm" autoComplete="current-password" />
                </div>
                <button type="submit" className="btn-outline btn-sm">Matikan OTP</button>
              </form>
            </details>
          </div>
        ) : me?.totpSecret ? (
          <div className="mt-5 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-start">
            <div className="rounded-2xl border border-[var(--tkd-line)] bg-white p-3">
              {otpQr ? (
                <img src={otpQr} alt="Kode QR untuk aplikasi autentikator" width={240} height={240} className="h-60 w-60" />
              ) : (
                <p className="w-60 text-center text-xs text-[var(--tkd-muted)]">QR gagal dibuat. Gunakan kunci manual di samping.</p>
              )}
            </div>
            <div className="space-y-4">
              <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--tkd-muted)]">
                <li>Buka aplikasi autentikator di HP, pilih tambah akun.</li>
                <li>Pindai kode QR di samping, atau masukkan kunci manual di bawah.</li>
                <li>Masukkan kode 6 digit yang muncul untuk menyelesaikan aktivasi.</li>
              </ol>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--tkd-muted)]">Kunci manual</p>
                <code className="mt-1 block break-all rounded-lg border border-[var(--tkd-line)] bg-white px-3 py-2 font-mono text-sm tracking-wider text-[var(--tkd-ink)]">{me.totpSecret}</code>
              </div>
              <form action={confirmTotpSetup} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="otp-code" className="label-tkd !mb-1 !text-xs">Kode 6 digit dari aplikasi</label>
                  <input id="otp-code" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required className="input-tkd !py-2 text-sm tracking-[0.3em]" autoComplete="one-time-code" placeholder="000000" />
                </div>
                <button type="submit" className="btn-primary btn-sm">Aktifkan OTP</button>
              </form>
              <form action={beginTotpSetup}>
                <button type="submit" className="text-xs font-medium text-[var(--tkd-primary)] hover:underline">Buat ulang kunci &amp; QR</button>
              </form>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <p className="text-sm leading-relaxed text-[var(--tkd-muted)]">
              Sangat disarankan untuk akun admin. Anda akan memindai QR dengan aplikasi autentikator dan mendapatkan 8 kode cadangan sekali pakai.
            </p>
            <form action={beginTotpSetup}>
              <button type="submit" className="btn-primary btn-sm">Aktifkan kunci 2 langkah</button>
            </form>
          </div>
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
