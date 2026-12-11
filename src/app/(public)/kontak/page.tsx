import { AtSign, Link2, Send, ArrowUpRight, CheckCircle2, Mail, MapPin, AlertCircle } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, defaultOfficialLinks } from '@/lib/site-setting-values'
import { submitContactAction } from '@/app/actions/public'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'
import MapEmbed from '@/components/MapEmbed'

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
  const [settings, params] = await Promise.all([getSiteSettings(), searchParams])

  const email = siteSetting(settings, 'contact_email')
  const instagram = siteSetting(settings, 'contact_instagram', siteSetting(settings, 'contact_ig'))
  const address = siteSetting(settings, 'contact_address', siteSetting(settings, 'campus_address', 'Universitas Bumigora, Mataram'))
  const carrdLink = siteSetting(settings, 'carrd_url', siteSetting(settings, 'link_carrd', defaultOfficialLinks.carrd))
  const channelLink = siteSetting(settings, 'wa_channel', siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel))
  const instagramLink = instagram
    ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`)
    : null

  const officialLinks = [
    carrdLink && { href: carrdLink, label: 'Tautan resmi (Carrd)', description: 'Semua tautan penting UKM dalam satu halaman.', icon: Link2 },
    channelLink && { href: channelLink, label: 'Kanal WhatsApp', description: 'Pengumuman resmi dan informasi latihan.', icon: Send },
    email && { href: `mailto:${email}`, label: 'Email', description: email, icon: Mail },
    instagramLink && { href: instagramLink, label: 'Instagram', description: instagram, icon: AtSign },
  ].filter(Boolean) as { href: string; label: string; description: string; icon: typeof Mail }[]

  return (
    <div>
      <PageHero
        label="Kontak"
        title="Hubungi Kami"
        description="Ada pertanyaan tentang latihan, pendaftaran, atau kerja sama? Kirim pesan atau gunakan kanal resmi di bawah ini."
      />

      <section className="section-shell">
        <div className="container-tkd">
          <Reveal>
            <MapEmbed settings={settings} />
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <Reveal>
                <div>
                  <span className="eyebrow">Informasi</span>
                  <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">Kanal resmi</h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--tkd-muted)]">
                    Gunakan kanal di bawah ini agar pesan Anda sampai ke pengurus yang tepat. Nomor WhatsApp pribadi pengurus tidak dipublikasikan untuk menghindari spam.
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
                    <p className="text-sm font-semibold text-[var(--tkd-ink)]">Alamat</p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{address}</p>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={80}>
              <div className="card-surface p-6 sm:p-8">
                <h2 className="text-2xl font-semibold text-[var(--tkd-ink)]">Kirim pesan</h2>
                <p className="mt-1 text-sm text-[var(--tkd-muted)]">Pesan akan masuk ke kotak masuk pengurus. Untuk mendaftar anggota, gunakan halaman pendaftaran.</p>

                {params?.success === '1' && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">
                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    Terima kasih! Pesan Anda sudah terkirim dan akan ditinjau pengurus.
                  </div>
                )}
                {params?.error === 'validasi' && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                    Periksa kembali data Anda. Nama minimal 3 karakter, email valid, dan pesan minimal 10 karakter.
                  </div>
                )}

                <form action={submitContactAction} className="mt-6 space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                  </div>
                  <div>
                    <label htmlFor="nama" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Nama lengkap</label>
                    <input required id="nama" name="nama" type="text" minLength={3} maxLength={100} className={inputClass} placeholder="Masukkan nama Anda" />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Email</label>
                    <input required id="email" name="email" type="email" className={inputClass} placeholder="email@contoh.com" />
                  </div>
                  <div>
                    <label htmlFor="pesan" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Pesan</label>
                    <textarea required id="pesan" name="pesan" rows={5} minLength={10} maxLength={2000} className={inputClass} placeholder="Tuliskan pesan Anda..."></textarea>
                  </div>
                  <button type="submit" className="btn-primary w-full">Kirim pesan</button>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
