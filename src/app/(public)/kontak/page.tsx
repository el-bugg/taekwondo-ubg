import prisma from '@/lib/prisma'
import { AtSign, Link2, Send, ArrowUpRight, CheckCircle2, Mail, MapPin, AlertCircle, FileText, Download, Lock, ExternalLink } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import { submitContactAction } from '@/app/actions/public'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import MapEmbed from '@/components/MapEmbed'
import TurnstileWidget from '@/components/TurnstileWidget'
import { getTurnstileSiteKey } from '@/lib/turnstile'
import { getLang } from '@/lib/lang-server';
import { translateText, translateMany } from '@/lib/translate'

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm text-[var(--tkd-ink)] outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'

export const metadata = {
  title: 'Kontak',
  description: 'Hubungi pengurus UKM Taekwondo Universitas Bumigora melalui formulir, email, Instagram, atau kanal WhatsApp resmi.',
}

export default async function Kontak({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const [settings, params, letters, lang] = await Promise.all([
    getSiteSettings(),
    searchParams,
    prisma.letterTemplate.findMany({
      where: { visibility: 'PUBLIC' },
      orderBy: [{ urutan: 'asc' }, { judul: 'asc' }],
    }),
    getLang(),
  ])
  const en = lang === 'en'

  const email = siteSetting(settings, 'contact_email')
  const turnstileKey = getTurnstileSiteKey()
  const instagram = siteSetting(settings, 'contact_instagram', siteSetting(settings, 'contact_ig'))
  const addressRaw = siteSetting(settings, 'contact_address', siteSetting(settings, 'campus_address', 'Universitas Bumigora, Mataram'))
  const carrdLink = siteSetting(settings, 'carrd_url', siteSetting(settings, 'link_carrd', defaultOfficialLinks.carrd))
  const channelLink = siteSetting(settings, 'wa_channel', siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel))
  const instagramLink = instagram
    ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`)
    : null

  const address = await translateText(addressRaw, lang)
  const letterJudul = await translateMany(letters.map(item => item.judul), lang)
  const letterDeskripsi = await translateMany(letters.map(item => item.deskripsi), lang)

  const officialLinks = [
    carrdLink && { href: carrdLink, label: en ? 'Official links (Carrd)' : 'Tautan resmi (Carrd)', description: en ? 'All important UKM links on one page.' : 'Semua tautan penting UKM dalam satu halaman.', icon: Link2 },
    channelLink && { href: channelLink, label: en ? 'WhatsApp Channel' : 'Kanal WhatsApp', description: en ? 'Official announcements and training information.' : 'Pengumuman resmi dan informasi latihan.', icon: Send },
    email && { href: `mailto:${email}`, label: 'Email', description: email, icon: Mail },
    instagramLink && { href: instagramLink, label: 'Instagram', description: instagram, icon: AtSign },
  ].filter(Boolean) as { href: string; label: string; description: string; icon: typeof Mail }[]

  return (
    <div>
      <PageHero
        label={en ? 'Contact' : 'Kontak'}
        title={en ? 'Contact Us' : 'Hubungi Kami'}
        description={
          en
            ? 'Questions about training, registration, or collaboration? Send a message or use the official channels below.'
            : 'Ada pertanyaan tentang latihan, pendaftaran, atau kerja sama? Kirim pesan atau gunakan kanal resmi di bawah ini.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd">
          <Reveal>
            <MapEmbed settings={settings} lang={lang} />
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <Reveal>
                <div>
                  <span className="eyebrow">{en ? 'Information' : 'Informasi'}</span>
                  <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Official channels' : 'Kanal resmi'}</h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--tkd-muted)]">
                    {en
                      ? 'Use the channels below so your message reaches the right team member. Personal WhatsApp numbers of officers are not published to avoid spam.'
                      : 'Gunakan kanal di bawah ini agar pesan Anda sampai ke pengurus yang tepat. Nomor WhatsApp pribadi pengurus tidak dipublikasikan untuk menghindari spam.'}
                  </p>
                </div>
              </Reveal>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {officialLinks.map((link, index) => (
                  <Reveal key={link.label} delay={index * 60}>
                    <a
                      href={link.href}
                      target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel={link.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      className="card-surface card-hover group flex h-full items-start gap-3 p-4"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                        <link.icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 text-sm font-semibold text-[var(--tkd-ink)] group-hover:text-[var(--tkd-primary)]">
                          {link.label}
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                        </span>
                        <span className="mt-0.5 block break-words text-xs leading-relaxed text-[var(--tkd-muted)]">{link.description}</span>
                      </span>
                    </a>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={120}>
                <div className="card-surface mt-4 flex items-start gap-3 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]"><MapPin className="h-4.5 w-4.5" /></span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--tkd-ink)]">{en ? 'Address' : 'Alamat'}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{address}</p>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={80}>
              <div className="card-surface p-6 sm:p-8">
                <h2 className="text-2xl font-semibold text-[var(--tkd-ink)]">{en ? 'Send a message' : 'Kirim pesan'}</h2>
                <p className="mt-1 text-sm text-[var(--tkd-muted)]">
                  {en
                    ? 'Messages go to the team’s inbox. To register as a member, use the registration page.'
                    : 'Pesan akan masuk ke kotak masuk pengurus. Untuk mendaftar anggota, gunakan halaman pendaftaran.'}
                </p>

                {params?.success === '1' && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">
                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en ? 'Thank you! Your message has been sent and will be reviewed by the team.' : 'Terima kasih! Pesan Anda sudah terkirim dan akan ditinjau pengurus.'}
                  </div>
                )}
                {params?.error === 'validasi' && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en
                      ? 'Please check your data. Name at least 3 characters, a valid email, and a message at least 10 characters.'
                      : 'Periksa kembali data Anda. Nama minimal 3 karakter, email valid, dan pesan minimal 10 karakter.'}
                  </div>
                )}
                {params?.error === 'limit' && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en ? 'Too many submissions from your network. Please try again in 1 hour.' : 'Terlalu banyak pengiriman dari jaringan Anda. Coba lagi dalam 1 jam.'}
                  </div>
                )}
                {params?.error === 'verifikasi' && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    {en ? 'Security verification failed or expired. Reload the page and try again.' : 'Verifikasi keamanan gagal atau kedaluwarsa. Muat ulang halaman lalu coba lagi.'}
                  </div>
                )}

                <form action={submitContactAction} className="mt-6 space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                  </div>
                  <div>
                    <label htmlFor="nama" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">{en ? 'Full name' : 'Nama lengkap'}</label>
                    <input required id="nama" name="nama" type="text" minLength={3} maxLength={100} className={inputClass} placeholder={en ? 'Enter your name' : 'Masukkan nama Anda'} />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Email</label>
                    <input required id="email" name="email" type="email" className={inputClass} placeholder="email@contoh.com" />
                  </div>
                  <div>
                    <label htmlFor="pesan" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">{en ? 'Message' : 'Pesan'}</label>
                    <textarea required id="pesan" name="pesan" rows={5} minLength={10} maxLength={2000} className={inputClass} placeholder={en ? 'Write your message...' : 'Tuliskan pesan Anda...'}></textarea>
                  </div>
                  {turnstileKey && <TurnstileWidget key={`turnstile-${params?.error ?? 'form'}`} siteKey={turnstileKey} />}
                  <button type="submit" className="btn-primary w-full">{en ? 'Send message' : 'Kirim pesan'}</button>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {letters.length > 0 && (
        <section id="surat" className="section-shell scroll-mt-24 pt-0">
          <div className="container-tkd">
            <Reveal>
              <div className="mb-8 max-w-2xl">
                <span className="eyebrow">{en ? 'Letters' : 'Surat'}</span>
                <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Public letter templates' : 'Template surat publik'}</h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--tkd-muted)]">
                  {en
                    ? 'Documents that members and related parties can open or download. Available in PDF and Word formats. Internal team letters are not shown here.'
                    : 'Dokumen yang dapat dibuka atau diunduh anggota dan pihak terkait. Tersedia dalam format PDF dan Word. Surat internal pengurus tidak ditampilkan di sini.'}
                </p>
              </div>
            </Reveal>

            <div className="grid gap-4 md:grid-cols-2">
              {letters.map((item, index) => {
                const isTemplate = item.fileUrl.startsWith('/templates/') && item.fileUrl.toLowerCase().endsWith('.html')
                const base = isTemplate ? item.fileUrl.slice(0, -5) : null
                const lower = item.fileUrl.toLowerCase()
                const isUpload = item.fileUrl.startsWith('/api/uploads/')
                const isPdf = lower.endsWith('.pdf')
                const isWord = lower.endsWith('.docx') || lower.endsWith('.doc')
                const isExcel = lower.endsWith('.xlsx')
                const fileLabel = isPdf ? 'PDF' : isWord ? 'Word' : isExcel ? 'Excel' : en ? 'file' : 'berkas'

                return (
                  <Reveal key={item.id} delay={index * 70}>
                    <div className="card-surface card-hover flex h-full flex-col p-6">
                      <div className="flex items-start gap-4">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                          <FileText className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="text-lg font-semibold leading-snug text-[var(--tkd-ink)]">{letterJudul[index] || item.judul}</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[var(--tkd-muted)]">{letterDeskripsi[index] || item.deskripsi}</p>
                        </div>
                      </div>
                      <div className="mt-auto flex flex-wrap gap-2 pt-5">
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--tkd-primary)] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--tkd-primary-dark)]"
                        >
                          <ExternalLink className="h-4 w-4" /> {en ? 'Open letter' : 'Buka surat'}
                        </a>
                        {base ? (
                          <>
                            <a
                              href={`${base}.pdf`}
                              download
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--tkd-line)] px-3.5 py-2 text-sm font-semibold text-[var(--tkd-ink)] transition-colors hover:border-[var(--tkd-gold)]"
                            >
                              <Download className="h-4 w-4" /> PDF
                            </a>
                            <a
                              href={`${base}.docx`}
                              download
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--tkd-line)] px-3.5 py-2 text-sm font-semibold text-[var(--tkd-ink)] transition-colors hover:border-[var(--tkd-gold)]"
                            >
                              <Download className="h-4 w-4" /> Word
                            </a>
                          </>
                        ) : (
                          <a
                            href={isUpload ? `${item.fileUrl}?download=1` : item.fileUrl}
                            download={isUpload ? undefined : true}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--tkd-line)] px-3.5 py-2 text-sm font-semibold text-[var(--tkd-ink)] transition-colors hover:border-[var(--tkd-gold)]"
                          >
                            <Download className="h-4 w-4" /> {en ? 'Download' : 'Unduh'} {fileLabel}
                          </a>
                        )}
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[var(--tkd-line)] bg-white/70 p-5 text-sm leading-relaxed text-[var(--tkd-muted)]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
              <p>
                {en
                  ? 'Internal letters such as inventories, handover reports, and orientation invitations are private. Those documents can only be accessed by officers through the admin panel.'
                  : 'Surat internal seperti inventaris, berita acara serah terima, dan undangan makrab bersifat privat. Dokumen tersebut hanya dapat diakses pengurus melalui panel admin.'}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
