export type SiteSettings = Record<string, string>

export const defaultOfficialLinks = {
  carrd: 'https://taekwondoubg.carrd.co/',
  maps: 'https://maps.app.goo.gl/SuPXhjX85kvNPXDD8',
  waChannel: 'https://whatsapp.com/channel/0029VbBOJTx2UPBEo6ZZ5i0K',
}

export const defaultContact = {
  email: 'taekwondoubg@gmail.com',
  address: 'Lapangan Universitas Bumigora, Mataram',
}

export const defaultRegistrationNote =
  'Biaya pendaftaran Rp30.000 sudah termasuk uang kas bulan pertama.\nSelanjutnya uang kas dibayar Rp5.000 per minggu.\nPembayaran melalui DANA ke Bendahara 1: 0877-5430-1441 (nomor yang sama dengan WhatsApp).\nKonfirmasi pendaftaran dan pembayaran melalui WhatsApp ke Bendahara 1 atau Bendahara 2.'

export const defaultRegistrationNoteEn =
  'The Rp30.000 registration fee already includes the first month of dues (uang kas).\nAfter that, dues are Rp5.000 per week.\nPay via DANA to Treasurer 1: 0877-5430-1441 (the same number as WhatsApp).\nConfirm your registration and payment via WhatsApp to Treasurer 1 or Treasurer 2.'

export function siteSetting(settings: SiteSettings, key: string, fallback = ''): string {
  return settings[key]?.trim() || fallback
}

export function contactEmail(settings: SiteSettings): string {
  return siteSetting(settings, 'contact_email', defaultContact.email)
}

export function contactAddress(settings: SiteSettings): string {
  const stored = siteSetting(settings, 'contact_address', siteSetting(settings, 'campus_address'))
  if (stored && stored.toLowerCase() !== 'universitas bumigora, mataram') return stored
  return defaultContact.address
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
