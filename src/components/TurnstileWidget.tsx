'use client'

import { useEffect, useRef } from 'react'

type TurnstileApi = {
  render: (container: HTMLElement, options: { sitekey: string; theme?: string; language?: string }) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

export default function TurnstileWidget({ siteKey, lang = 'id' }: { siteKey: string; lang?: 'id' | 'en' }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const en = lang === 'en'

  useEffect(() => {
    if (!siteKey) return
    let cancelled = false
    let widgetId: string | null = null

    const render = () => {
      if (cancelled || widgetId || !containerRef.current || !window.turnstile) return
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'light',
        language: lang,
      })
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]')
    if (window.turnstile) {
      render()
    } else if (existing) {
      existing.addEventListener('load', render)
    } else {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.turnstileScript = 'true'
      script.addEventListener('load', render)
      document.head.appendChild(script)
    }

    return () => {
      cancelled = true
      if (existing) existing.removeEventListener('load', render)
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.remove(widgetId)
        } catch {
        }
      }
    }
  }, [siteKey, lang])

  return (
    <div>
      <div ref={containerRef} />
      <p className="mt-1 text-xs text-[var(--tkd-muted)]">
        {en ? 'Protected by Cloudflare Turnstile to prevent spam.' : 'Dilindungi Cloudflare Turnstile untuk mencegah spam.'}
      </p>
    </div>
  )
}
