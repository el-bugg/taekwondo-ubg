export const TINGKAT_OPTIONS = ['Internasional', 'Nasional', 'Provinsi', 'Kota', 'Universitas', 'Lainnya'] as const

export type TingkatKejuaraan = (typeof TINGKAT_OPTIONS)[number]

export const TINGKAT_LABELS: Record<TingkatKejuaraan, { id: string; en: string }> = {
  Internasional: { id: 'Internasional', en: 'International' },
  Nasional: { id: 'Nasional', en: 'National' },
  Provinsi: { id: 'Provinsi', en: 'Provincial' },
  Kota: { id: 'Kota', en: 'City' },
  Universitas: { id: 'Universitas', en: 'University' },
  Lainnya: { id: 'Lainnya', en: 'Other' },
}

const TINGKAT_RANK: Record<TingkatKejuaraan, number> = {
  Internasional: 1,
  Nasional: 2,
  Provinsi: 3,
  Kota: 4,
  Universitas: 5,
  Lainnya: 6,
}

export function normalizeTingkat(value: string | null | undefined, kejuaraan = ''): TingkatKejuaraan {
  const raw = (value ?? '').trim()
  if ((TINGKAT_OPTIONS as readonly string[]).includes(raw)) return raw as TingkatKejuaraan

  const text = kejuaraan.toLowerCase()
  if (/internasional|international/.test(text)) return 'Internasional'
  if (/nasional|national/.test(text)) return 'Nasional'
  if (/provinsi|wilayah|regional|bintang mataram/.test(text)) return 'Provinsi'
  if (/\bkota\b|unram cup/.test(text)) return 'Kota'
  if (/universitas|university/.test(text)) return 'Universitas'
  return 'Lainnya'
}

export function rankTingkat(value: TingkatKejuaraan) {
  return TINGKAT_RANK[value]
}
