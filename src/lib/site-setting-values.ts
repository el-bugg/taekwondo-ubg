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
