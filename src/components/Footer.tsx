import Link from 'next/link'
import Image from 'next/image'
import { MapPin, AtSign, Link2, Send, Mail, Lock, GraduationCap } from 'lucide-react'
import { siteSetting, defaultOfficialLinks, type SiteSettings } from '@/lib/site-setting-values'

export default function Footer({ settings = {} }: { settings?: SiteSettings }) {
  const siteName = siteSetting(settings, 'site_name', 'Taekwondo UBG')
  const email = siteSetting(settings, 'contact_email')
  const instagram = siteSetting(settings, 'contact_instagram', siteSetting(settings, 'contact_ig'))
  const carrdLink = siteSetting(settings, 'carrd_url', siteSetting(settings, 'link_carrd', defaultOfficialLinks.carrd))
  const mapsLink = siteSetting(settings, 'maps_url', siteSetting(settings, 'link_maps', defaultOfficialLinks.maps))
  const channelLink = siteSetting(settings, 'wa_channel', siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel))
  const address = siteSetting(settings, 'contact_address', siteSetting(settings, 'campus_address', 'Universitas Bumigora, Mataram'))
  const instagramLink = instagram
    ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`)
    : null

  return (
    <footer className="relative overflow-hidden bg-[var(--tkd-black)] text-[#DCE1F2]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--tkd-gold)]/70 to-transparent" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--tkd-primary)]/25 blur-3xl" />

      <div className="container-tkd relative py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-white">
                <Image src={siteSetting(settings, 'site_logo', '/logo.jpg')} alt={`Logo ${siteName}`} width={44} height={44} className="h-full w-full object-contain p-1" unoptimized />
              </span>
              <div className="leading-tight">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[var(--tkd-gold-light)]">UKM Universitas Bumigora</p>
                <p className="font-heading text-xl font-semibold text-white">{siteName}</p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#AEB6CF]">
              {siteSetting(settings, 'footer_description', 'Unit Kegiatan Mahasiswa Taekwondo Universitas Bumigora. Informasi latihan, prestasi, berita, dan pendaftaran anggota.')}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {carrdLink && (
                <a href={carrdLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#DCE1F2] transition-colors hover:border-[var(--tkd-gold-light)]/60 hover:text-white">
                  <Link2 className="h-3.5 w-3.5 text-[var(--tkd-gold-light)]" /> Tautan resmi
                </a>
              )}
              {channelLink && (
                <a href={channelLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#DCE1F2] transition-colors hover:border-[var(--tkd-gold-light)]/60 hover:text-white">
                  <Send className="h-3.5 w-3.5 text-[var(--tkd-gold-light)]" /> Kanal WhatsApp
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">Jelajahi</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#AEB6CF]">
              <li><Link href="/" className="transition-colors hover:text-white">Beranda</Link></li>
              <li><Link href="/tentang" className="transition-colors hover:text-white">Tentang</Link></li>
              <li><Link href="/jadwal" className="transition-colors hover:text-white">Jadwal</Link></li>
              <li><Link href="/prestasi" className="transition-colors hover:text-white">Prestasi</Link></li>
              <li><Link href="/berita" className="transition-colors hover:text-white">Berita</Link></li>
              <li><Link href="/galeri" className="transition-colors hover:text-white">Galeri</Link></li>
              <li><Link href="/kontak" className="transition-colors hover:text-white">Kontak</Link></li>
              <li><Link href="/daftar" className="transition-colors hover:text-white">Pendaftaran</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">Hubungi</h3>
            <ul className="mt-5 space-y-3 text-sm text-[#AEB6CF]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-gold-light)]" />
                <span className="leading-relaxed">{address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-gold-light)]" />
                {email ? (
                  <a href={`mailto:${email}`} className="transition-colors hover:text-white">{email}</a>
                ) : (
                  <Link href="/kontak" className="transition-colors hover:text-white">Formulir kontak</Link>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <AtSign className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-gold-light)]" />
                {instagramLink ? (
                  <a href={instagramLink} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">{instagram}</a>
                ) : (
                  <span>Instagram belum diatur</span>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-gold-light)]" />
                {mapsLink ? (
                  <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">Buka lokasi di Google Maps</a>
                ) : (
                  <span>Lokasi belum diatur</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-[var(--tkd-gold-light)]">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[#9AA4C2]">Didukung oleh</p>
              <p className="text-sm font-semibold text-white">Universitas Bumigora</p>
            </div>
          </div>
          <a
            href="https://www.instagram.com/universitasbumigora"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#DCE1F2] transition-colors hover:border-[var(--tkd-gold-light)]/60 hover:text-white"
          >
            <AtSign className="h-3.5 w-3.5 text-[var(--tkd-gold-light)]" /> @universitasbumigora
          </a>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#818CAF] sm:flex-row">
          <p>© {new Date().getFullYear()} {siteName}. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="inline-flex items-center gap-1.5 transition-colors hover:text-white"><Lock className="h-3.5 w-3.5" /> Login admin</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
