import Image from 'next/image'
import { AtSign, Medal } from 'lucide-react'
import ParallaxMedia from '@/components/ParallaxMedia'
import { prodiLabel } from '@/lib/taekwondo'

export type AchievementCardItem = {
  id: string
  judul: string
  kejuaraan: string
  kategori: string
  namaAtlet: string
  nim?: string | null
  jurusan?: string | null
  instagram?: string | null
  fotoUrl?: string | null
}

const MEDAL_STYLES: Record<number, { id: string; en: string; badge: string; media: string }> = {
  1: {
    id: 'Juara 1',
    en: '1st Place',
    badge: 'border-[#E6C675] bg-[#FBF4DF] text-[#7A5A12]',
    media: 'from-[#1B2C86] via-[#101F63] to-[#A9771B]',
  },
  2: {
    id: 'Juara 2',
    en: '2nd Place',
    badge: 'border-[#C9D2E0] bg-[#F1F4F9] text-[#475569]',
    media: 'from-[#1B2C86] via-[#101F63] to-[#7F8FA6]',
  },
  3: {
    id: 'Juara 3',
    en: '3rd Place',
    badge: 'border-[#E0B79A] bg-[#F9EEE5] text-[#7A4727]',
    media: 'from-[#1B2C86] via-[#101F63] to-[#9A6339]',
  },
}

const DEFAULT_MEDIA = 'from-[#1B2C86] via-[#101F63] to-[#8A1538]'

function rankOf(judul: string) {
  const match = judul.match(/^Juara\s*([123])\b/i)
  return match ? Number(match[1]) : 0
}

function initialsOf(nama: string) {
  const parts = nama.trim().split(/\s+/).slice(0, 2)
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || '?'
}

export default function AchievementCard({
  item,
  detail,
  kejuaraan,
  kategori,
  lang = 'id',
  showKejuaraan = false,
}: {
  item: AchievementCardItem
  detail: string
  kejuaraan: string
  kategori: string
  lang?: 'id' | 'en'
  showKejuaraan?: boolean
}) {
  const en = lang === 'en'
  const rank = rankOf(item.judul)
  const medal = MEDAL_STYLES[rank]
  const prodi = prodiLabel(item.jurusan)

  return (
    <article className="card-surface card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--tkd-primary-tint)]">
        {item.fotoUrl ? (
          <ParallaxMedia className="absolute inset-0">
            <Image
              src={item.fotoUrl}
              alt={`Foto ${item.namaAtlet}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-[center_18%] transition-transform duration-700 group-hover:scale-[1.04]"
              unoptimized
            />
          </ParallaxMedia>
        ) : (
          <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${medal ? medal.media : DEFAULT_MEDIA}`}>
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_55%)]" aria-hidden="true" />
            <Medal className="absolute -bottom-4 -right-3 h-24 w-24 text-white/10" aria-hidden="true" />
            <span className="relative grid h-20 w-20 place-items-center rounded-full border-4 border-white/25 bg-white/10 font-heading text-2xl font-bold text-white backdrop-blur-sm">
              {initialsOf(item.namaAtlet)}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {medal && (
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide ${medal.badge}`}>
              <Medal className="h-3 w-3" aria-hidden="true" />
              {en ? medal.en : medal.id}
            </span>
          )}
          <span className="inline-flex items-center rounded-full border border-[var(--tkd-line)] bg-[var(--tkd-surface)] px-2.5 py-1 text-[0.66rem] font-medium text-[var(--tkd-muted)]">
            {kategori}
          </span>
        </div>
        <h4 className="mt-3 text-lg font-semibold leading-snug text-[var(--tkd-ink)] transition-colors duration-300 group-hover:text-[var(--tkd-primary)]">
          {item.namaAtlet}
        </h4>
        <p className="mt-1.5 text-sm font-medium leading-snug text-[var(--tkd-primary)]">
          {detail}
        </p>
        {showKejuaraan && kejuaraan && (
          <p className="mt-1 text-xs leading-relaxed text-[var(--tkd-muted)]">{kejuaraan}</p>
        )}
        {(prodi || item.nim) && (
          <p className="mt-2.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
            {prodi}
            {prodi && item.nim && <span> · </span>}
            {item.nim && <span>NIM {item.nim}</span>}
          </p>
        )}
        {item.instagram && (
          <div className="mt-auto pt-4">
            <div className="border-t border-[var(--tkd-line)] pt-3">
              <a
                href={`https://instagram.com/${item.instagram.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--tkd-line)] px-2.5 py-1 text-xs font-medium text-[var(--tkd-primary)] transition-colors hover:bg-[var(--tkd-primary-tint)]"
              >
                <AtSign className="h-3 w-3" aria-hidden="true" /> @{item.instagram.replace(/^@/, '')}
              </a>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
