export function mediaDownloadHref(url: string, caption?: string | null) {
  const ext = url.includes('.') ? url.slice(url.lastIndexOf('.') + 1) : 'jpg'
  const base = (caption || 'media-galeri').replace(/[^\w\-. ]+/g, '_').slice(0, 80)
  const name = /\.(jpg|jpeg|png|webp|mp4|webm|ogg)$/i.test(base) ? base : `${base}.${ext}`
  return `${url}?download=1&name=${encodeURIComponent(name)}`
}
