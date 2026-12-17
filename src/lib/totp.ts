import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const BACKUP_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const STEP_SECONDS = 30
const DIGITS = 6

export function base32Encode(buffer: Buffer) {
  let bits = 0
  let value = 0
  let output = ''
  for (const byte of buffer) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
    value &= (1 << bits) - 1
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  return output
}

export function base32Decode(input: string) {
  const clean = input.toUpperCase().replace(/\s+/g, '').replace(/=+$/g, '')
  let bits = 0
  let value = 0
  const bytes: number[] = []
  for (const char of clean) {
    const index = BASE32_ALPHABET.indexOf(char)
    if (index === -1) throw new Error('Invalid base32 secret')
    value = (value << 5) | index
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
      value &= (1 << bits) - 1
    }
  }
  return Buffer.from(bytes)
}

export function generateTotpSecret() {
  return base32Encode(randomBytes(20))
}

export function totpStep(now = Date.now()) {
  return Math.floor(now / 1000 / STEP_SECONDS)
}

export function generateTotp(secret: string, step: number) {
  const key = base32Decode(secret)
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const digest = createHmac('sha1', key).update(counter).digest()
  const offset = digest[digest.length - 1] & 0x0f
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff)
  return String(binary % 10 ** DIGITS).padStart(DIGITS, '0')
}

export function verifyTotp(
  secret: string,
  token: string,
  options: { window?: number; now?: number; minStep?: number } = {},
) {
  if (!/^\d{6}$/.test(token)) return null
  const { window = 1, now = Date.now(), minStep } = options
  const current = totpStep(now)
  const deltas = [0]
  for (let offset = 1; offset <= window; offset += 1) {
    deltas.push(offset, -offset)
  }
  const tokenBuffer = Buffer.from(token)
  for (const delta of deltas) {
    const step = current + delta
    if (step < 0) continue
    if (minStep !== undefined && step <= minStep) continue
    const expected = Buffer.from(generateTotp(secret, step))
    if (expected.length === tokenBuffer.length && timingSafeEqual(expected, tokenBuffer)) {
      return { step }
    }
  }
  return null
}

export function otpauthUrl(secret: string, account: string, issuer = 'UKM Taekwondo UBG') {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: String(DIGITS),
    period: String(STEP_SECONDS),
  })
  return `otpauth://totp/${label}?${params.toString()}`
}

export function generateBackupCodes(count = 8) {
  return Array.from({ length: count }, () => {
    const bytes = randomBytes(8)
    let raw = ''
    for (let i = 0; i < 8; i += 1) raw += BACKUP_ALPHABET[bytes[i] % BACKUP_ALPHABET.length]
    return `${raw.slice(0, 4)}-${raw.slice(4)}`
  })
}

export function normalizeBackupCode(code: string) {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function hashBackupCode(code: string) {
  return createHash('sha256').update(normalizeBackupCode(code)).digest('hex')
}

export function parseBackupCodeHashes(raw: string | null) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function consumeBackupCode(raw: string | null, code: string) {
  const hashes = parseBackupCodeHashes(raw)
  if (hashes.length === 0) return null
  const normalized = normalizeBackupCode(code)
  if (normalized.length < 8) return null
  const hash = hashBackupCode(code)
  const index = hashes.indexOf(hash)
  if (index === -1) return null
  return { remaining: hashes.filter((_, i) => i !== index) }
}
