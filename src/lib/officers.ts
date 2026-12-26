export type OfficerPeriodItem = {
  periode: string
  urutan: number
  nama: string
}

export type PeriodGroup<T extends OfficerPeriodItem> = {
  periode: string
  endYear: number
  officers: T[]
}

export function periodEndYear(periode: string) {
  if (/sekarang|now|present|kini/i.test(periode)) return 9999
  const years = periode.match(/\d{4}/g)
  if (!years) return 0
  return Math.max(...years.map(Number))
}

export function groupOfficersByPeriod<T extends OfficerPeriodItem>(officers: T[]): PeriodGroup<T>[] {
  const map = new Map<string, T[]>()
  for (const officer of officers) {
    const key = officer.periode.trim() || 'Periode belum ditetapkan'
    const list = map.get(key)
    if (list) list.push(officer)
    else map.set(key, [officer])
  }

  return [...map.entries()]
    .map(([periode, list]) => ({
      periode,
      endYear: periodEndYear(periode),
      officers: [...list].sort((a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama)),
    }))
    .sort((a, b) => b.endYear - a.endYear || b.periode.localeCompare(a.periode))
}

export function normalizeInstagram(raw: string) {
  let value = raw.trim()
  if (!value) return null
  value = value.replace(/^https?:\/\//i, '').replace(/^(www\.)?instagram\.com\/?/i, '')
  value = value.replace(/^@/, '').split(/[/?#\s]/)[0]
  return /^[A-Za-z0-9._]{1,30}$/.test(value) ? value : null
}

const OFFICER_PHOTOS: Record<string, string> = {
  'ahmad zaki aldrin': '/officers/ahmad-zaki-aldrin.jpg',
  'nurchaliza': '/officers/nurchaliza.jpg',
  'kamiruddin': '/officers/kamiruddin.jpg',
  'mardiana': '/officers/mardiana.jpg',
  'lola apriza': '/officers/lola-apriza.jpg',
}

export function officerPhotoUrl(nama: string, fotoUrl?: string | null): string | null {
  const stored = fotoUrl?.trim()
  if (stored) return stored
  return OFFICER_PHOTOS[nama.trim().toLowerCase().replace(/\s+/g, ' ')] ?? null
}
