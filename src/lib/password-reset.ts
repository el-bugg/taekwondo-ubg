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

export function validateNewPassword(newPassword: string, confirmPassword: string) {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return 'Password baru minimal 12 karakter.'
  }
  if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return 'Password baru harus mengandung huruf dan angka.'
  }
  if (newPassword !== confirmPassword) {
    return 'Konfirmasi password tidak cocok.'
  }
  return null
}
