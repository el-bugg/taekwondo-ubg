'use client'

import { useState } from 'react'
import { SABUK_LEVELS, sabukLabel } from '@/lib/taekwondo'
import type { Lang } from '@/lib/i18n'

export default function RegistrationExperience({ inputClass, labelClass, lang = 'id' }: { inputClass: string; labelClass: string; lang?: Lang }) {
  const [pernah, setPernah] = useState(false)
  const en = lang === 'en'

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className={labelClass}>
          {en ? 'Is this your first time training Taekwondo?' : 'Apakah ini pertama kali Anda mengikuti latihan Taekwondo?'}
        </legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
              pernah ? 'border-[var(--tkd-line)] bg-white' : 'border-[var(--tkd-primary)] bg-[var(--tkd-primary-tint)]/50'
            }`}
          >
            <input
              type="radio"
              name="pengalaman"
              value="baru"
              checked={!pernah}
              onChange={() => setPernah(false)}
              className="mt-0.5 h-4 w-4 accent-[var(--tkd-primary)]"
            />
            <span>
              <span className="block text-sm font-semibold text-[var(--tkd-ink)]">{en ? 'Yes, this is my first time' : 'Ya, baru pertama kali'}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--tkd-muted)]">
                {en ? 'Start from white belt together with other new participants.' : 'Mulai dari sabuk putih bersama peserta baru lainnya.'}
              </span>
            </span>
          </label>
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
              pernah ? 'border-[var(--tkd-primary)] bg-[var(--tkd-primary-tint)]/50' : 'border-[var(--tkd-line)] bg-white'
            }`}
          >
            <input
              type="radio"
              name="pengalaman"
              value="pernah"
              checked={pernah}
              onChange={() => setPernah(true)}
              className="mt-0.5 h-4 w-4 accent-[var(--tkd-primary)]"
            />
            <span>
              <span className="block text-sm font-semibold text-[var(--tkd-ink)]">{en ? 'No, I have trained before' : 'Tidak, sudah pernah ikut'}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--tkd-muted)]">
                {en ? 'Choose the belt level you currently hold.' : 'Pilih tingkatan sabuk yang sedang Anda pegang.'}
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      {pernah && (
        <div>
          <label htmlFor="sabukSaatIni" className={labelClass}>{en ? 'Current belt' : 'Sabuk saat ini'}</label>
          <select required id="sabukSaatIni" name="sabukSaatIni" className={inputClass} defaultValue="Putih (10 Geup)">
            {SABUK_LEVELS.map(sabuk => <option key={sabuk} value={sabuk}>{sabukLabel(sabuk, lang)}</option>)}
          </select>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
            {en
              ? 'The geup order follows the Kukkiwon standard: white 10 geup up to red-black 1 geup, then black belt (dan).'
              : 'Urutan geup mengikuti standar Kukkiwon: putih 10 geup hingga merah ujung hitam 1 geup, lalu sabuk hitam (dan).'}
          </p>
        </div>
      )}
    </div>
  )
}
