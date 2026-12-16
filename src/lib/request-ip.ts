export function getClientIp(headers: { get(name: string): string | null } | undefined) {
  const forwarded = headers?.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded.slice(0, 64)
  const real = headers?.get('x-real-ip')?.trim()
  return real ? real.slice(0, 64) : 'tidak diketahui'
}
