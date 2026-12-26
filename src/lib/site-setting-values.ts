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

export const defaultRegistrationIntro =
  'Formulir ini tidak memungut pembayaran apa pun. Info iuran anggota dan langkah konfirmasi akan muncul setelah pendaftaran terkirim.'

export const defaultRegistrationIntroEn =
  'This form does not collect any payment. Membership dues info and confirmation steps will appear after you submit your registration.'

export const defaultRegistrationNote =
  'Terima kasih sudah mendaftar! Untuk administrasi anggota baru, iuran pendaftaran Rp30.000 sudah termasuk uang kas bulan pertama, lalu uang kas berikutnya Rp5.000 per minggu.\nPembayaran bisa lewat DANA ke Bendahara 1: 0877-5430-1441 (nomor yang sama dengan WhatsApp).\nKalau sudah, konfirmasi pendaftaran dan pembayaran lewat WhatsApp ke Bendahara 1 atau Bendahara 2, ya.'

export const defaultRegistrationNoteEn =
  'Thank you for registering! For new member administration, the Rp30.000 registration fee already includes the first month of dues, and the following dues are Rp5.000 per week.\nPayment can be made via DANA to Treasurer 1: 0877-5430-1441 (the same number as WhatsApp).\nOnce done, confirm your registration and payment via WhatsApp to Treasurer 1 or Treasurer 2.'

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
