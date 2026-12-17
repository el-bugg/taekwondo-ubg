export function getTurnstileSiteKey() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim() || ''
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim() || ''
  return siteKey && secretKey ? siteKey : ''
}

export function isTurnstileEnabled() {
  return Boolean(getTurnstileSiteKey())
}

export async function verifyTurnstile(token: string, ip?: string) {
  if (!isTurnstileEnabled()) return true
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim() || ''
  if (!token) return false
  try {
    const body = new URLSearchParams({ secret: secretKey, response: token.slice(0, 2048) })
    if (ip && ip !== 'tidak diketahui') body.set('remoteip', ip)
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return false
    const data = (await response.json()) as { success?: boolean }
    return data.success === true
  } catch {
    return false
  }
}
