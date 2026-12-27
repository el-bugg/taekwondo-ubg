import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowUpRight,
  AtSign,
  CalendarDays,
  ExternalLink,
  Home,
  Images,
  Info,
  Link2,
  Mail,
  MapPin,
  Newspaper,
  Send,
  Trophy,
  UserPlus,
} from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { contactAddress, contactEmail, defaultOfficialLinks, siteSetting } from '@/lib/site-setting-values'
import { getLang } from '@/lib/lang-server'
import { translateText } from '@/lib/translate'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return lang === 'en'
    ? {
        title: 'Official Links',
        description: 'All official links of UKM Taekwondo Universitas Bumigora in one page.',
      }
    : {
        title: 'Tautan Resmi',
        description: 'Semua tautan resmi UKM Taekwondo Universitas Bumigora dalam satu halaman.',
      }
}

export default async function TautanPage() {
  const [settings, lang] = await Promise.all([getSiteSettings(), getLang()])
  const en = lang === 'en'

  const email = contactEmail(settings)
  const instagram = siteSetting(settings, 'contact_instagram', siteSetting(settings, 'contact_ig'))
  const channelLink = siteSetting(settings, 'wa_channel', siteSetting(settings, 'link_wa_channel', defaultOfficialLinks.waChannel))
  const mapsLink = siteSetting(settings, 'maps_url', siteSetting(settings, 'link_maps', defaultOfficialLinks.maps))
  const instagramLink = instagram
    ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`)
    : null
  const address = await translateText(contactAddress(settings), lang)

  const internalLinks = [
    { href: '/', label: en ? 'Home' : 'Beranda', description: en ? 'Slogan, schedule highlights, achievements, and latest news.' : 'Slogan, sorotan jadwal, prestasi, dan berita terbaru.', icon: Home },
    { href: '/tentang', label: en ? 'About' : 'Tentang', description: en ? 'History, vision, mission, and management structure.' : 'Sejarah, visi, misi, dan struktur pengurus.', icon: Info },
    { href: '/jadwal', label: en ? 'Schedule' : 'Jadwal', description: en ? 'Weekly training times and locations.' : 'Waktu dan lokasi latihan mingguan.', icon: CalendarDays },
    { href: '/prestasi', label: en ? 'Achievements' : 'Prestasi', description: en ? 'Recorded achievements of UKM members.' : 'Prestasi yang tercatat dari anggota UKM.', icon: Trophy },
    { href: '/berita', label: en ? 'News' : 'Berita', description: en ? 'Announcements and summaries of club activities.' : 'Pengumuman dan ringkasan kegiatan UKM.', icon: Newspaper },
    { href: '/galeri', label: en ? 'Gallery' : 'Galeri', description: en ? 'Documentation of training and events.' : 'Dokumentasi latihan dan kegiatan.', icon: Images },
    { href: '/kontak', label: en ? 'Contact' : 'Kontak', description: en ? 'Send a message or reach the management team.' : 'Kirim pesan atau hubungi pengurus.', icon: Mail },
    { href: '/daftar', label: en ? 'Registration' : 'Pendaftaran', description: en ? 'Register as a new member.' : 'Daftar sebagai anggota baru.', icon: UserPlus },
  ]

  const externalLinks = [
    channelLink && { href: channelLink, label: en ? 'WhatsApp Channel' : 'Kanal WhatsApp', description: en ? 'Official announcements and training information.' : 'Pengumuman resmi dan informasi latihan.', icon: Send },
    instagramLink && { href: instagramLink, label: 'Instagram', description: instagram, icon: AtSign },
    email && { href: `mailto:${email}`, label: 'Email', description: email, icon: Mail },
    mapsLink && { href: mapsLink, label: en ? 'Google Maps' : 'Google Maps', description: address, icon: MapPin },
  ].filter(Boolean) as { href: string; label: string; description: string; icon: typeof Mail }[]

  return (
    <div>
      <PageHero
        label={en ? 'Links' : 'Tautan'}
        title={en ? 'Official Links' : 'Tautan Resmi'}
        description={
          en
            ? 'All important pages and official channels of UKM Taekwondo Universitas Bumigora in one place.'
            : 'Semua halaman penting dan kanal resmi UKM Taekwondo Universitas Bumigora dalam satu halaman.'
        }
      />

      <section className="section-shell">
        <div className="container-tkd">
          <Reveal>
            <div>
              <span className="eyebrow">{en ? 'Website' : 'Website'}</span>
              <h2 className="mt-4 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">{en ? 'Pages on this site' : 'Halaman di situs ini'}</h2>
            </div>
          </Reveal>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {internalLinks.map((link, index) => (
              <Reveal key={link.href} delay={index * 50} className="h-full">
                <Link href={link.href} className="card-surface card-hover group flex h-full items-start gap-3 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                    <link.icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-sm font-semibold text-[var(--tkd-ink)] group-hover:text-[var(--tkd-primary)]">
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[var(--tkd-muted)]">{link.description}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-12">
              <span className="eyebrow">{en ? 'Channels' : 'Kanal'}</span>
              <h2 className="mt-4 flex items-center gap-2 text-2xl font-semibold text-[var(--tkd-ink)] sm:text-3xl">
                <Link2 className="h-6 w-6 text-[var(--tkd-primary)]" /> {en ? 'Official channels' : 'Kanal resmi'}
              </h2>
            </div>
          </Reveal>

          {externalLinks.length === 0 ? (
            <div className="card-surface mt-7 p-8 text-center text-sm text-[var(--tkd-muted)]">
              {en ? 'Official channels have not been configured yet.' : 'Kanal resmi belum diatur.'}
            </div>
          ) : (
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {externalLinks.map((link, index) => (
                <Reveal key={link.label} delay={index * 60} className="h-full">
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-surface card-hover group flex h-full items-start gap-3 p-4"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                      <link.icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 text-sm font-semibold text-[var(--tkd-ink)] group-hover:text-[var(--tkd-primary)]">
                        {link.label}
                        <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                      </span>
                      <span className="mt-0.5 block break-words text-xs leading-relaxed text-[var(--tkd-muted)]">{link.description}</span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
