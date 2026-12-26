import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

export const OTP_TTL_MS = 10 * 60 * 1000
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000
export const OTP_MAX_ATTEMPTS = 5
export const MIN_PASSWORD_LENGTH = 12

function secret() {
  return process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || 'local-reset-otp'
}

export function generateResetOtp() {
  return String(randomInt(0, 1000000)).padStart(6, '0')
}

export function hashResetOtp(userId: string, code: string) {
  return createHmac('sha256', secret()).update(`${userId}:${code}`).digest('hex')
}

export function verifyResetOtp(userId: string, code: string, expectedHash: string) {
  const actual = Buffer.from(hashResetOtp(userId, code), 'hex')
  const expected = Buffer.from(expectedHash, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export type StoredOtp = { hash: string; expiresAt: number }

export function serializeOtpList(entries: StoredOtp[]) {
  return JSON.stringify(entries)
}

export function parseOtpList(stored: string, fallbackExpiresAt: number): StoredOtp[] {
  if (stored.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(stored)
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is StoredOtp =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as StoredOtp).hash === 'string' &&
            typeof (item as StoredOtp).expiresAt === 'number'
        )
      }
    } catch {
    }
  }
  return [{ hash: stored, expiresAt: fallbackExpiresAt }]
}

export function verifyStoredOtp(userId: string, code: string, entries: StoredOtp[], now = Date.now()) {
  return entries.some(entry => entry.expiresAt > now && verifyResetOtp(userId, code, entry.hash))
}

export function validateNewPassword(newPassword: string, confirmPassword: string, lang: 'id' | 'en' = 'id') {
  const en = lang === 'en'
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return en ? 'New password must be at least 12 characters.' : 'Password baru minimal 12 karakter.'
  }
  if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return en ? 'New password must contain letters and numbers.' : 'Password baru harus mengandung huruf dan angka.'
  }
  if (newPassword !== confirmPassword) {
    return en ? 'Password confirmation does not match.' : 'Konfirmasi password tidak cocok.'
  }
  return null
}
