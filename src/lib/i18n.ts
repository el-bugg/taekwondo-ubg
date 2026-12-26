export type Lang = 'id' | 'en'

export const LANG_COOKIE = 'lang'

export function t(lang: Lang, id: string, en: string): string {
  return lang === 'en' ? en : id
}

export const BULAN: Record<Lang, string[]> = {
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}

export function formatTanggal(
  date: Date | null | undefined,
  lang: Lang,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string {
  if (!date) return ''
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { ...opts, timeZone: 'UTC' })
}

export const HARI_EN: Record<string, string> = {
  Senin: 'Monday',
  Selasa: 'Tuesday',
  Rabu: 'Wednesday',
  Kamis: 'Thursday',
  Jumat: 'Friday',
  Sabtu: 'Saturday',
  Minggu: 'Sunday',
}

export function hariLabel(hari: string, lang: Lang): string {
  return lang === 'en' ? HARI_EN[hari] ?? hari : hari
}

export function periodeLabel(periode: string, lang: Lang): string {
  if (lang !== 'en') return periode
  return periode
    .replace(/\bsekarang\b/gi, 'present')
    .replace(/\bsejak\b/gi, 'since')
    .replace(/^periode belum ditetapkan$/i, 'Period not set yet')
}
