import { ExternalLink, MapPin } from 'lucide-react'
import { siteSetting, type SiteSettings } from '@/lib/site-setting-values'
import type { Lang } from '@/lib/i18n'
import { translateText } from '@/lib/translate'

export default async function MapEmbed({ settings, className = '', lang = 'id' }: { settings: SiteSettings; className?: string; lang?: Lang }) {
  const en = lang === 'en'
  const embedUrl = siteSetting(settings, 'map_embed_url')
  const addressRaw = siteSetting(settings, 'contact_address', siteSetting(settings, 'campus_address', 'Universitas Bumigora, Mataram'))
  const mapsLink = siteSetting(settings, 'maps_url', siteSetting(settings, 'link_maps'))
  const address = await translateText(addressRaw, lang)

  const src = embedUrl || `https://www.google.com/maps?q=${encodeURIComponent(addressRaw)}&output=embed`

  return (
    <div className={`overflow-hidden rounded-[var(--tkd-radius)] border border-[var(--tkd-line)] bg-white shadow-[var(--tkd-shadow-soft)] ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tkd-line)] px-5 py-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
            <MapPin className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--tkd-ink)]">{en ? 'Training location' : 'Lokasi latihan'}</p>
            <p className="text-xs leading-relaxed text-[var(--tkd-muted)]">{address}</p>
          </div>
        </div>
        {mapsLink && (
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tkd-line)] px-3 py-1.5 text-xs font-semibold text-[var(--tkd-primary)] transition-colors hover:border-[var(--tkd-primary)] hover:bg-[var(--tkd-primary)] hover:text-white"
          >
            {en ? 'Open Maps' : 'Buka Maps'} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      <iframe
        src={src}
        title={en ? 'Taekwondo UBG training location map' : 'Peta lokasi latihan Taekwondo UBG'}
        className="h-[22rem] w-full border-0 sm:h-[26rem] lg:h-[30rem]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  )
}
