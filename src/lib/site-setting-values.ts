export type SiteSettings = Record<string, string>

// Tautan resmi default agar situs tetap informatif sebelum pengurus menyimpan pengaturan.
export const defaultOfficialLinks = {
  carrd: 'https://taekwondoubg.carrd.co/',
  maps: 'https://maps.app.goo.gl/SuPXhjX85kvNPXDD8',
  waChannel: 'https://whatsapp.com/channel/0029VbBOJTx2UPBEo6ZZ5i0K',
}

export function siteSetting(settings: SiteSettings, key: string, fallback = ''): string {
  return settings[key]?.trim() || fallback
}

export function whatsappUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : null
}

export function formatWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return phone
  const local = digits.startsWith('62') ? digits.slice(2) : digits.replace(/^0/, '')
  const match = local.match(/^(\d{3})(\d{4})(\d+)$/)
  return match ? `+62 ${match[1]}-${match[2]}-${match[3]}` : phone
}
