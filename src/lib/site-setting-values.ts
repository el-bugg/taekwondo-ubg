export type SiteSettings = Record<string, string>

export function siteSetting(settings: SiteSettings, key: string, fallback = ''): string {
  return settings[key]?.trim() || fallback
}

export function whatsappUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : null
}
