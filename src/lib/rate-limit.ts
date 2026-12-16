const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_EMAIL = 5
const MAX_PER_IP = 20

type Entry = { count: number; resetAt: number }

const attempts = new Map<string, Entry>()

function prune(now: number) {
  if (attempts.size < 500) return
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key)
  }
}

function check(key: string, max: number) {
  const now = Date.now()
  const entry = attempts.get(key)
  if (!entry || entry.resetAt <= now) return { allowed: true, retryAfter: 0 }
  if (entry.count >= max) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) }
  }
  return { allowed: true, retryAfter: 0 }
}

export function checkLoginRateLimit(email: string, ip: string) {
  prune(Date.now())
  const emailCheck = check(`email:${email}`, MAX_PER_EMAIL)
  if (!emailCheck.allowed) return emailCheck
  return check(`ip:${ip}`, MAX_PER_IP)
}

export function recordLoginFailure(email: string, ip: string) {
  const now = Date.now()
  for (const [key, max] of [
    [`email:${email}`, MAX_PER_EMAIL],
    [`ip:${ip}`, MAX_PER_IP],
  ] as const) {
    const entry = attempts.get(key)
    if (!entry || entry.resetAt <= now) {
      attempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
    } else if (entry.count < max) {
      entry.count += 1
    }
  }
}

export function clearLoginFailures(email: string) {
  attempts.delete(`email:${email}`)
}

export function consumeRateLimit(bucket: string, max: number, windowMs: number) {
  const now = Date.now()
  prune(now)
  const key = `limit:${bucket}`
  const entry = attempts.get(key)
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfter: 0 }
  }
  if (entry.count >= max) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) }
  }
  entry.count += 1
  return { allowed: true, retryAfter: 0 }
}
