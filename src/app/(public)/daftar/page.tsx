import Link from 'next/link'
import { cookies } from 'next/headers'
import type { Metadata } from 'next'
import { CheckCircle2, MessageCircle, ClipboardCheck, Clock, AlertCircle, ArrowRight } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, whatsappUrl, formatWhatsApp, defaultRegistrationIntro, defaultRegistrationIntroEn, defaultRegistrationNote, defaultRegistrationNoteEn } from '@/lib/site-setting-values'
import { submitRegistrationAction } from '@/app/actions/public'
import RegistrationExperience from '@/components/RegistrationExperience'
import TurnstileWidget from '@/components/TurnstileWidget'
import { getTurnstileSiteKey } from '@/lib/turnstile'
import { UBG_FACULTIES, UBG_FACULTY_COUNT, UBG_PRODI_COUNT, facultyLabel, prodiLabel } from '@/lib/taekwondo'
import { getLang } from '@/lib/lang-server';
import { translateText } from '@/lib/translate'

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm text-[var(--tkd-ink)] outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'
const labelClass = 'mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]'

function treasurerName(name: string, en: boolean) {
  if (!en) return name
  return name.replace(/^bendahara\s*(\d+)$/i, (_, n: string) => `Treasurer ${n}`)
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'Member Registration',
        description: 'New member registration form for UKM Taekwondo Universitas Bumigora. After submitting, continue confirmation via the treasurer’s WhatsApp.',
      }
    : {
        title: 'Pendaftaran Anggota',
        description: 'Formulir pendaftaran anggota baru UKM Taekwondo Universitas Bumigora. Setelah mengirim, lanjutkan konfirmasi melalui WhatsApp bendahara.',
      }
}

export default async function Daftar({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const [{ success, error }, settings, cookieStore, lang] = await Promise.all([searchParams, getSiteSettings(), cookies(), getLang()])
  const en = lang === 'en'
  const showSuccess = success === '1' && cookieStore.get('daftar_submitted')?.value === '1'
  const turnstileKey = getTurnstileSiteKey()

  const treasurers = [
    { name: siteSetting(settings, 'treasurer_name_1', 'Bendahara 1'), wa: siteSetting(settings, 'treasurer_wa_1', '6287754301441') },
    { name: siteSetting(settings, 'treasurer_name_2', 'Bendahara 2'), wa: siteSetting(settings, 'treasurer_wa_2', '6282341714531') },
  ]
    .map(entry => ({ ...entry, name: treasurerName(entry.name, en), link: whatsappUrl(entry.wa) }))
    .filter((entry): entry is { name: string; wa: string; link: string } => Boolean(entry.link))
  const registrationIntroDb = siteSetting(settings, 'registration_intro')
  const registrationIntro = registrationIntroDb
    ? await translateText(registrationIntroDb, lang)
    : (en ? defaultRegistrationIntroEn : defaultRegistrationIntro)
  const registrationNoteDb = siteSetting(settings, 'registration_note')
  const registrationNote = registrationNoteDb
    ? (await translateText(registrationNoteDb, lang)).replace(/\s*\(uang kas\)/gi, en ? '' : ' (uang kas)')
    : (en ? defaultRegistrationNoteEn : defaultRegistrationNote)
  const waText = encodeURIComponent(
    en
      ? 'Hello, I have filled the Taekwondo UBG membership registration form. I would like to continue the registration and payment confirmation.'
      : 'Halo, saya sudah mengisi formulir pendaftaran anggota Taekwondo UBG. Saya ingin melanjutkan konfirmasi pendaftaran dan pembayaran.'
  )

  const steps = en
    ? [
        { icon: ClipboardCheck, title: 'Data received by the team', text: 'The team will check that your registration data is complete.' },
        { icon: MessageCircle, title: 'Confirm with the treasurer', text: 'Contact the treasurer on WhatsApp to confirm registration and payment details.' },
        { icon: Clock, title: 'Wait for training info', text: 'Once confirmed, you will receive the schedule for your first training session.' },
      ]
    : [
        { icon: ClipboardCheck, title: 'Data diterima pengurus', text: 'Pengurus akan memeriksa kelengkapan data pendaftaran Anda.' },
        { icon: MessageCircle, title: 'Konfirmasi ke bendahara', text: 'Hubungi bendahara melalui WhatsApp untuk konfirmasi pendaftaran dan informasi pembayaran.' },
        { icon: Clock, title: 'Tunggu informasi latihan', text: 'Setelah konfirmasi selesai, Anda akan mendapat informasi jadwal latihan pertama.' },
      ]

  return (
    <div>
      <PageHero
        label={en ? 'Registration' : 'Pendaftaran'}
        title={en ? 'Join Taekwondo UBG' : 'Gabung Taekwondo UBG'}
        description={
          en
            ? 'Fill in the form below. Your data goes to the team’s member list, then you continue confirmation via the treasurer’s WhatsApp.'
            : 'Isi formulir berikut. Data akan masuk ke daftar anggota pengurus, lalu Anda melanjutkan konfirmasi melalui WhatsApp bendahara.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd max-w-2xl">
          {showSuccess ? (
            <div className="card-surface p-8 sm:p-12">
              <div className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h2 className="mt-5 text-2xl font-semibold text-[var(--tkd-ink)]">{en ? 'Registration sent successfully' : 'Pendaftaran berhasil dikirim'}</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--tkd-muted)]">
                  {en
                    ? 'Your data has been added to the team’s member list. No account or login is needed. Continue with the steps below for confirmation.'
                    : 'Data Anda sudah masuk ke daftar anggota pengurus. Tidak perlu membuat akun atau login. Lanjutkan langkah berikut untuk konfirmasi.'}
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {steps.map((step, index) => (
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

              {treasurers.length > 0 ? (
                <div className="mt-8 rounded-2xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/60 p-5">
                  <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-[var(--tkd-gold-ink)]">{en ? 'Treasurer WhatsApp' : 'WhatsApp bendahara'}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {treasurers.map(treasurer => (
                      <div key={treasurer.link} className="rounded-xl border border-[var(--tkd-line)] bg-white/80 p-4 text-center">
                        <p className="text-sm font-semibold text-[var(--tkd-ink)]">{treasurer.name}</p>
                        <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">{formatWhatsApp(treasurer.wa)}</p>
                        <a
                          href={`${treasurer.link}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary mt-3 w-full"
                        >
                          <MessageCircle className="h-4 w-4" /> {en ? 'Chat on WhatsApp' : 'Chat via WhatsApp'}
                        </a>
                      </div>
                    ))}
                  </div>
                  {registrationNote && <p className="mt-4 text-center whitespace-pre-line text-xs leading-relaxed text-[var(--tkd-muted)]">{registrationNote}</p>}
                </div>
              ) : (
                <div className="mt-8 rounded-2xl border border-[#F0D9C4] bg-[#FBF4EE] p-5 text-center text-sm leading-relaxed text-[#8A4B1F]">
                  {en
                    ? 'The treasurer’s WhatsApp number has not been set yet. Please contact the team via the contact page or official channels for confirmation.'
                    : 'Nomor WhatsApp bendahara belum diatur. Silakan hubungi pengurus melalui halaman kontak atau kanal resmi untuk konfirmasi.'}
                </div>
              )}

              <Link href="/" className="mt-6 inline-flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-[var(--tkd-primary)] hover:text-[var(--tkd-gold-ink)]">
                {en ? 'Back to home' : 'Kembali ke beranda'} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <Reveal>
              {registrationIntro && (
                <div className="mb-5 rounded-2xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/60 p-4 text-sm leading-relaxed text-[var(--tkd-muted)]">
                  <p className="whitespace-pre-line">{registrationIntro}</p>
                </div>
              )}
              <form action={submitRegistrationAction} className="card-surface space-y-5 p-6 sm:p-8">
                {error === 'validasi' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en
                      ? 'Please check your data: name at least 3 letters, student ID 8–20 digits if filled, WhatsApp number starting with 08/628, cohort year between 2000 and next year, both addresses at least 10 characters, reason to join at least 40 characters (about 6 words), and the commitment statement must be checked.'
                      : 'Periksa kembali data Anda: nama minimal 3 huruf, NIM/NISN 8–20 angka bila diisi, nomor WhatsApp diawali 08 atau 628, angkatan 4 angka antara 2000 dan tahun depan, alamat asal dan domisili minimal 10 karakter, alasan bergabung minimal 40 karakter (sekitar 6 kata), dan pernyataan komitmen harus dicentang.'}
                  </div>
                )}
                {error === 'limit' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en ? 'Too many submissions from your network. Please try again in 1 hour.' : 'Terlalu banyak pengiriman dari jaringan Anda. Coba lagi dalam 1 jam.'}
                  </div>
                )}
                {error === 'verifikasi' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en ? 'Security verification failed or expired. Reload the page and try again.' : 'Verifikasi keamanan gagal atau kedaluwarsa. Muat ulang halaman lalu coba lagi.'}
                  </div>
                )}
                {error === 'ganda' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en
                      ? 'This email, WhatsApp number, or student ID is already registered. If you have registered before, please contact the treasurer to confirm.'
                      : 'Email, nomor WhatsApp, atau NIM ini sudah terdaftar. Jika Anda sudah pernah mendaftar, silakan hubungi bendahara untuk konfirmasi.'}
                  </div>
                )}

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div>
                  <label htmlFor="nama" className={labelClass}>{en ? 'Full name' : 'Nama lengkap'}</label>
                  <input required id="nama" type="text" name="nama" minLength={3} maxLength={100} className={inputClass} placeholder={en ? 'Name as on your student card' : 'Nama sesuai KTM'} />
                </div>
                <div>
                  <label htmlFor="nim" className={labelClass}>{en ? 'Student ID / NISN' : 'NIM / NISN'} <span className="font-normal text-[var(--tkd-muted)]">({en ? 'optional' : 'opsional'})</span></label>
                  <input id="nim" type="text" name="nim" inputMode="numeric" pattern="[0-9]{8,20}" maxLength={20} className={inputClass} placeholder={en ? 'Student ID number' : 'Nomor Induk Mahasiswa/Siswa'} title={en ? '8–20 digits' : '8–20 angka'} />
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">{en ? 'Leave blank if you do not have one. Fill with 8–20 digits only.' : 'Kosongkan jika belum punya. Isi hanya 8–20 angka.'}</p>
                </div>
                <div>
                  <label htmlFor="email" className={labelClass}>Email</label>
                  <input required id="email" type="email" name="email" className={inputClass} placeholder={en ? 'email@example.com' : 'email@contoh.com'} />
                </div>
                <div>
                  <label htmlFor="asalInstansi" className={labelClass}>{en ? 'University / institution / school' : 'Asal universitas / instansi / sekolah'}</label>
                  <input required id="asalInstansi" type="text" name="asalInstansi" minLength={3} maxLength={150} className={inputClass} placeholder={en ? 'Universitas Bumigora, SMAN 1 Mataram, or another institution' : 'Universitas Bumigora, SMAN 1 Mataram, atau instansi lain'} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fakultas" className={labelClass}>{en ? 'Faculty' : 'Fakultas'} <span className="font-normal text-[var(--tkd-muted)]">({en ? 'if a student' : 'jika mahasiswa'})</span></label>
                    <select id="fakultas" name="fakultas" className={inputClass} defaultValue="">
                      <option value="">{en ? '— Not applicable —' : '— Tidak berlaku —'}</option>
                      {UBG_FACULTIES.map(faculty => (
                        <option key={faculty.name} value={faculty.name}>{facultyLabel(faculty.name, lang)}</option>
                      ))}
                      <option value="Lainnya">{en ? 'Other' : 'Lainnya'}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prodi" className={labelClass}>{en ? 'Study program' : 'Program studi'} <span className="font-normal text-[var(--tkd-muted)]">({en ? 'if a student' : 'jika mahasiswa'})</span></label>
                    <select id="prodi" name="prodi" className={inputClass} defaultValue="">
                      <option value="">{en ? '— Not applicable —' : '— Tidak berlaku —'}</option>
                      {UBG_FACULTIES.map(faculty => (
                        <optgroup key={faculty.name} label={facultyLabel(faculty.name, lang)}>
                          {faculty.prodi.map(prodi => (
                            <option key={prodi} value={prodi}>{en ? prodiLabel(prodi, 'en') : prodi}</option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="Lainnya">{en ? 'Other' : 'Lainnya'}</option>
                    </select>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[var(--tkd-muted)]">
                  {en
                    ? `The list follows the ${UBG_FACULTY_COUNT} faculties and ${UBG_PRODI_COUNT} study programs of Universitas Bumigora. Choose "Other" if your program is not listed.`
                    : `Daftar mengikuti ${UBG_FACULTY_COUNT} fakultas dan ${UBG_PRODI_COUNT} program studi Universitas Bumigora. Pilih "Lainnya" jika program studi Anda belum tercantum.`}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="angkatan" className={labelClass}>{en ? 'Cohort / year' : 'Angkatan / tahun'} <span className="font-normal text-[var(--tkd-muted)]">({en ? 'optional' : 'opsional'})</span></label>
                    <input id="angkatan" type="text" name="angkatan" inputMode="numeric" pattern="\d{4}" maxLength={4} className={inputClass} placeholder={en ? 'e.g. 2025' : 'Contoh: 2025'} title={en ? '4 digits, between 2000 and next year' : '4 angka, antara 2000 dan tahun depan'} />
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">{en ? '4 digits, between 2000 and next year.' : '4 angka, antara 2000 dan tahun depan.'}</p>
                  </div>
                  <div>
                    <label htmlFor="noWa" className={labelClass}>{en ? 'WhatsApp number' : 'No WhatsApp'}</label>
                    <input required id="noWa" type="tel" name="noWa" inputMode="tel" pattern="[0-9+ -]{10,18}" className={inputClass} placeholder="08xxxxxxxxxx" title={en ? 'Start with 08 or 628, 10–15 digits' : 'Diawali 08 atau 628, 10–15 angka'} />
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">{en ? 'Start with 08 or 628 (10–15 digits).' : 'Diawali 08 atau 628 (10–15 angka).'}</p>
                  </div>
                </div>
                <RegistrationExperience inputClass={inputClass} labelClass={labelClass} lang={lang} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="alamatAsal" className={labelClass}>{en ? 'Home address' : 'Alamat asal'}</label>
                    <textarea required id="alamatAsal" name="alamatAsal" rows={3} minLength={10} maxLength={300} className={inputClass} placeholder={en ? 'Home address as on your ID / family card' : 'Alamat asal sesuai KTP/KK'}></textarea>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">{en ? 'At least 10 characters: street, village, district, city.' : 'Minimal 10 karakter: jalan, desa/kelurahan, kecamatan, kota.'}</p>
                  </div>
                  <div>
                    <label htmlFor="alamatDomisili" className={labelClass}>{en ? 'Current residence' : 'Domisili / tempat tinggal sekarang'}</label>
                    <textarea required id="alamatDomisili" name="alamatDomisili" rows={3} minLength={10} maxLength={300} className={inputClass} placeholder={en ? 'Where you live now' : 'Alamat tempat tinggal saat ini'}></textarea>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">{en ? 'At least 10 characters: street, village, district, city.' : 'Minimal 10 karakter: jalan, desa/kelurahan, kecamatan, kota.'}</p>
                  </div>
                </div>
                <div>
                  <label htmlFor="alasan" className={labelClass}>{en ? 'Reason for joining' : 'Alasan bergabung'}</label>
                  <textarea required id="alasan" name="alasan" rows={4} minLength={40} maxLength={1000} className={inputClass} placeholder={en ? 'Tell us your motivation for joining, at least 2–3 sentences' : 'Ceritakan motivasi Anda bergabung, minimal 2–3 kalimat'}></textarea>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">{en ? 'At least 40 characters (about 6 words). Tell us what encourages you to join and what you hope to achieve.' : 'Minimal 40 karakter (sekitar 6 kata). Ceritakan apa yang mendorong Anda bergabung dan harapan Anda setelah ikut UKM.'}</p>
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-bg)] p-4">
                  <input required type="checkbox" name="komitmen" value="ya" className="mt-1 h-4 w-4 shrink-0 accent-[var(--tkd-primary)]" />
                  <span className="text-sm leading-relaxed text-[var(--tkd-muted)]">
                    {en
                      ? 'I am committed to attending training and activities, and I accept the applicable sanctions if I do not.'
                      : 'Saya serius akan mengikuti latihan dan kegiatan yang ada, jika tidak saya akan siap menerima sanksi yang berlaku.'}
                  </span>
                </label>

                <p className="text-xs leading-relaxed text-[var(--tkd-muted)]">
                  {en
                    ? 'By submitting the form, you agree that this data is used for registration and UKM communication. No account is created automatically.'
                    : 'Dengan mengirim formulir, Anda setuju data ini digunakan untuk keperluan pendaftaran dan komunikasi UKM. Tidak ada akun yang dibuat otomatis.'}
                </p>
                {turnstileKey && <TurnstileWidget key={`turnstile-${error ?? 'form'}`} siteKey={turnstileKey} lang={lang} />}
                <button type="submit" className="btn-primary w-full">{en ? 'Submit registration' : 'Kirim pendaftaran'}</button>
              </form>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  )
}
