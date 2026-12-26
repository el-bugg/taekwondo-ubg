export function maskNim(nim?: string | null): string {
  const value = nim?.trim()
  if (!value) return ''
  if (value.length <= 4) return '***'
  if (value.length <= 7) return `${value.slice(0, 1)}***${value.slice(-1)}`
  return `${value.slice(0, 2)}***${value.slice(-3)}`
}
