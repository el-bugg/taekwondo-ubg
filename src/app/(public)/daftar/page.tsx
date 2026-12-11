import Link from 'next/link'
import { CheckCircle2, MessageCircle, ClipboardCheck, Clock, AlertCircle, ArrowRight } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, whatsappUrl } from '@/lib/site-setting-values'
import { submitRegistrationAction } from '@/app/actions/public'

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm text-[var(--tkd-ink)] outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'
const labelClass = 'mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]'

export const metadata = {
  title: 'Pendaftaran Anggota',
  description: 'Formulir pendaftaran anggota baru UKM Taekwondo Universitas Bumigora. Setelah mengirim, lanjutkan konfirmasi melalui WhatsApp bendahara.',
}

export default async function Daftar({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const [{ success, error }, settings] = await Promise.all([searchParams, getSiteSettings()])

  const treasurerWa = siteSetting(settings, 'treasurer_wa')
  const treasurerName = siteSetting(settings, 'treasurer_name', 'Bendahara UKM Taekwondo UBG')
  const treasurerLink = treasurerWa ? whatsappUrl(treasurerWa) : null
  const registrationNote = siteSetting(settings, 'registration_note')
  const waText = encodeURIComponent(
    'Halo, saya sudah mengisi formulir pendaftaran anggota Taekwondo UBG. Saya ingin melanjutkan konfirmasi pendaftaran dan pembayaran.'
  )

  return (
    <div>
      <PageHero
        label="Pendaftaran"
        title="Gabung Taekwondo UBG"
        description="Isi formulir berikut. Data akan masuk ke daftar anggota pengurus, lalu Anda melanjutkan konfirmasi melalui WhatsApp bendahara."
      />

      <section className="section-shell">
        <div className="container-tkd max-w-2xl">
          {success ? (
            <div className="card-surface p-8 sm:p-12">
              <div className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h2 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">Pendaftaran berhasil dikirim</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--tkd-muted)]">
                  Data Anda sudah masuk ke daftar anggota pengurus. Tidak perlu membuat akun atau login. Lanjutkan langkah berikut untuk konfirmasi.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {[
                  { icon: ClipboardCheck, title: 'Data diterima pengurus', text: 'Pengurus akan memeriksa kelengkapan data pendaftaran Anda.' },
                  { icon: MessageCircle, title: 'Konfirmasi ke bendahara', text: 'Hubungi bendahara melalui WhatsApp untuk konfirmasi pendaftaran dan informasi pembayaran.' },
                  { icon: Clock, title: 'Tunggu informasi latihan', text: 'Setelah konfirmasi selesai, Anda akan mendapat informasi jadwal latihan pertama.' },
                ].map((step, index) => (
                  <div key={step.title} className="flex items-start gap-3 rounded-xl border border-[var(--tkd-line)] bg-white/70 p-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                      <step.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--tkd-ink)]">{index + 1}. {step.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-[var(--tkd-muted)]">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {treasurerLink ? (
                <div className="mt-8 rounded-2xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/60 p-5 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold-ink)]">WhatsApp bendahara</p>
                  <p className="mt-1 text-sm text-[var(--tkd-muted)]">{treasurerName}</p>
                  <a
                    href={`${treasurerLink}?text=${waText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary mt-4 w-full sm:w-auto"
                  >
                    <MessageCircle className="h-4 w-4" /> Hubungi bendahara
                  </a>
                  {registrationNote && <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[var(--tkd-muted)]">{registrationNote}</p>}
                </div>
              ) : (
                <div className="mt-8 rounded-2xl border border-[#F0D9C4] bg-[#FBF4EE] p-5 text-center text-sm leading-relaxed text-[#8A4B1F]">
                  Nomor WhatsApp bendahara belum diatur. Silakan hubungi pengurus melalui halaman kontak atau kanal resmi untuk konfirmasi.
                </div>
              )}

              <Link href="/" className="mt-6 inline-flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)] hover:text-[var(--tkd-gold-ink)]">
                Kembali ke beranda <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <Reveal>
              <form action={submitRegistrationAction} className="card-surface space-y-5 p-6 sm:p-8">
                {error === 'validasi' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    Periksa kembali data Anda. Pastikan nama, NIM, email, nomor WhatsApp, dan alasan bergabung sudah benar.
                  </div>
                )}

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div>
                  <label htmlFor="nama" className={labelClass}>Nama lengkap</label>
                  <input required id="nama" type="text" name="nama" minLength={3} maxLength={100} className={inputClass} placeholder="Nama sesuai KTM" />
                </div>
                <div>
                  <label htmlFor="nim" className={labelClass}>NIM</label>
                  <input required id="nim" type="text" name="nim" minLength={5} maxLength={30} className={inputClass} placeholder="Nomor Induk Mahasiswa" />
                </div>
                <div>
                  <label htmlFor="email" className={labelClass}>Email</label>
                  <input required id="email" type="email" name="email" className={inputClass} placeholder="email@contoh.com" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fakultas" className={labelClass}>Fakultas</label>
                    <select required id="fakultas" name="fakultas" className={inputClass} defaultValue="">
                      <option value="" disabled>Pilih fakultas</option>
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
                    <select required id="prodi" name="prodi" className={inputClass} defaultValue="">
                      <option value="" disabled>Pilih program studi</option>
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
                    <input required id="angkatan" type="text" name="angkatan" inputMode="numeric" pattern="\d{4}" maxLength={4} className={inputClass} placeholder="Contoh: 2025" />
                  </div>
                  <div>
                    <label htmlFor="noWa" className={labelClass}>No WhatsApp</label>
                    <input required id="noWa" type="tel" name="noWa" inputMode="tel" pattern="[0-9+ ]{9,18}" className={inputClass} placeholder="08xxxxxxxxxx" />
                  </div>
                </div>
                <div>
                  <label htmlFor="sabukSaatIni" className={labelClass}>Sabuk saat ini</label>
                  <select id="sabukSaatIni" name="sabukSaatIni" className={inputClass} defaultValue="Putih">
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
                  <textarea required id="alasan" name="alasan" rows={4} minLength={10} maxLength={1000} className={inputClass} placeholder="Ceritakan singkat alasan Anda bergabung"></textarea>
                </div>

                <p className="text-xs leading-relaxed text-[var(--tkd-muted)]">
                  Dengan mengirim formulir, Anda setuju data ini digunakan untuk keperluan pendaftaran dan komunikasi UKM. Tidak ada akun yang dibuat otomatis.
                </p>
                <button type="submit" className="btn-primary w-full">Kirim pendaftaran</button>
              </form>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  )
}
