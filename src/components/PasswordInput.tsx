'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { InputHTMLAttributes } from 'react'

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { lang?: 'id' | 'en' }

export default function PasswordInput({ className = '', style, lang = 'id', ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const label = lang === 'en'
    ? (visible ? 'Hide password' : 'Show password')
    : (visible ? 'Sembunyikan password' : 'Tampilkan password')

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={className}
        style={{ paddingRight: '2.75rem', ...style }}
      />
      <button
        type="button"
        onClick={() => setVisible(prev => !prev)}
        aria-label={label}
        aria-pressed={visible}
        title={label}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--tkd-muted)] transition-colors hover:text-[var(--tkd-ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tkd-gold)]/40"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
      </button>
    </div>
  )
}
