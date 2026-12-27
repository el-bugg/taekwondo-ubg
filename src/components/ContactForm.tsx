'use client'

import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { submitContactAction } from '@/app/actions/public'
import TurnstileWidget from '@/components/TurnstileWidget'
import type { Lang } from '@/lib/i18n'

const inputClass = 'w-full rounded-xl border border-[var(--tkd-line)] bg-white p-3 text-sm text-[var(--tkd-ink)] outline-none transition-all focus:border-[var(--tkd-gold)] focus:ring-2 focus:ring-[var(--tkd-gold)]/25'

export default function ContactForm({
  lang,
  turnstileKey,
  errorKey,
}: {
  lang: Lang
  turnstileKey: string
  errorKey?: string
}) {
  const en = lang === 'en'
  const [anonim, setAnonim] = useState(false)

  return (
    <form action={submitContactAction} className="mt-6 space-y-4">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-bg)]/60 p-3.5">
        <input
          type="checkbox"
          name="anonim"
          value="1"
          checked={anonim}
          onChange={event => setAnonim(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[var(--tkd-primary)]"
        />
        <span>
          <span className="block text-sm font-medium text-[var(--tkd-ink)]">
            {en ? 'Send anonymously' : 'Kirim sebagai anonim'}
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-[var(--tkd-muted)]">
            {en
              ? 'For criticism, suggestions, or personal opinions. Your name and email will not be asked or stored in the message.'
              : 'Untuk kritik, saran, atau pendapat pribadi. Nama dan email tidak diminta dan tidak disimpan di pesan.'}
          </span>
        </span>
      </label>

      {anonim ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]/50 p-3.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
          <span>
            {en
              ? 'This message will appear as “Anonim” in the admin inbox. If you want a reply, uncheck this option and fill in your email.'
              : 'Pesan akan tampil sebagai “Anonim” di kotak masuk admin. Jika ingin mendapat balasan, hapus centang dan isi email Anda.'}
          </span>
        </div>
      ) : (
        <>
          <div>
            <label htmlFor="nama" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">{en ? 'Full name' : 'Nama lengkap'}</label>
            <input required id="nama" name="nama" type="text" minLength={3} maxLength={100} className={inputClass} placeholder={en ? 'Enter your name' : 'Masukkan nama Anda'} />
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">Email</label>
            <input required id="email" name="email" type="email" className={inputClass} placeholder={en ? 'email@example.com' : 'email@contoh.com'} />
          </div>
        </>
      )}

      <div>
        <label htmlFor="pesan" className="mb-1.5 block text-sm font-medium text-[var(--tkd-ink)]">{en ? 'Message' : 'Pesan'}</label>
        <textarea required id="pesan" name="pesan" rows={5} minLength={10} maxLength={2000} className={inputClass} placeholder={en ? 'Write your message...' : 'Tuliskan pesan Anda...'}></textarea>
      </div>

      {turnstileKey && <TurnstileWidget key={`turnstile-${errorKey ?? 'form'}`} siteKey={turnstileKey} lang={lang} />}
      <button type="submit" className="btn-primary w-full">{en ? 'Send message' : 'Kirim pesan'}</button>
    </form>
  )
}
