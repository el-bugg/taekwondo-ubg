'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Languages } from 'lucide-react'
import type { Lang } from '@/lib/i18n'

export default function LanguageToggle({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const setLang = (next: Lang) => {
    if (next === lang) return
    document.cookie = `tkd_lang=${next}; path=/; samesite=lax`
    startTransition(() => router.refresh())
  }

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-[var(--tkd-line)] bg-white/80 p-1 text-xs font-semibold ${
        pending ? 'opacity-60' : ''
      } ${compact ? 'w-full justify-center' : ''}`}
      role="group"
      aria-label={lang === 'en' ? 'Language' : 'Bahasa'}
    >
      <Languages className="ml-1.5 h-3.5 w-3.5 text-[var(--tkd-gold-ink)]" aria-hidden />
      {(['id', 'en'] as const).map(code => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-2 py-1 uppercase tracking-wide transition-colors ${
            lang === code
              ? 'bg-[var(--tkd-primary)] text-white'
              : 'text-[var(--tkd-ink)]/75 hover:text-[var(--tkd-primary)]'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
