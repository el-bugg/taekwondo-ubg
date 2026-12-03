'use client'

import { Download } from 'lucide-react'

export default function GalleryDownloadAll({ hrefs }: { hrefs: string[] }) {
  if (hrefs.length === 0) return null

  function downloadAll() {
    hrefs.forEach((href, index) => {
      setTimeout(() => {
        const link = document.createElement('a')
        link.href = href
        link.rel = 'noopener'
        document.body.appendChild(link)
        link.click()
        link.remove()
      }, index * 500)
    })
  }

  return (
    <button type="button" onClick={downloadAll} className="btn-primary btn-sm">
      <Download className="h-4 w-4" /> Unduh Semua ({hrefs.length})
    </button>
  )
}
