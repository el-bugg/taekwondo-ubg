export const TINGKAT_OPTIONS = ['Internasional', 'Nasional', 'Provinsi'] as const

export type TingkatKejuaraan = (typeof TINGKAT_OPTIONS)[number]

export const TINGKAT_LABELS: Record<TingkatKejuaraan, { id: string; en: string }> = {
  Internasional: { id: 'Internasional', en: 'International' },
  Nasional: { id: 'Nasional', en: 'National' },
  Provinsi: { id: 'Provinsi', en: 'Provincial' },
}

const TINGKAT_RANK: Record<TingkatKejuaraan, number> = {
  Internasional: 1,
  Nasional: 2,
  Provinsi: 3,
}

export function normalizeTingkat(value: string | null | undefined, kejuaraan = ''): TingkatKejuaraan {
  const raw = (value ?? '').trim()
  if (raw === 'Internasional' || raw === 'Nasional' || raw === 'Provinsi') return raw

  const text = `${raw} ${kejuaraan}`.toLowerCase()
  if (/internasional|international/.test(text)) return 'Internasional'
  if (/nasional|national/.test(text)) return 'Nasional'
  return 'Provinsi'
}

export function rankTingkat(value: TingkatKejuaraan) {
  return TINGKAT_RANK[value]
}

export function rankOfJudul(judul: string) {
  const match = judul.match(/^Juara\s*([123])\b/i)
  return match ? Number(match[1]) : 0
}

export function detailJudul(judul: string) {
  return rankOfJudul(judul) ? judul.replace(/^Juara\s*[123]\b\s*/i, '').trim() : judul
}
