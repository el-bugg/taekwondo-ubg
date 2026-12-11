'use client'

import { useState } from 'react'
import { SABUK_LEVELS } from '@/lib/taekwondo'

export default function RegistrationExperience({ inputClass, labelClass }: { inputClass: string; labelClass: string }) {
  const [pernah, setPernah] = useState(false)

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className={labelClass}>Apakah ini pertama kali Anda mengikuti latihan Taekwondo?</legend>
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
              <span className="block text-sm font-semibold text-[var(--tkd-ink)]">Ya, baru pertama kali</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--tkd-muted)]">Mulai dari sabuk putih bersama peserta baru lainnya.</span>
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
              <span className="block text-sm font-semibold text-[var(--tkd-ink)]">Tidak, sudah pernah ikut</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--tkd-muted)]">Pilih tingkatan sabuk yang sedang Anda pegang.</span>
            </span>
          </label>
        </div>
      </fieldset>

      {pernah && (
        <div>
          <label htmlFor="sabukSaatIni" className={labelClass}>Sabuk saat ini</label>
          <select required id="sabukSaatIni" name="sabukSaatIni" className={inputClass} defaultValue="Putih (10 Geup)">
            {SABUK_LEVELS.map(sabuk => <option key={sabuk} value={sabuk}>{sabuk}</option>)}
          </select>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--tkd-muted)]">
            Urutan geup mengikuti standar Kukkiwon: putih 10 geup hingga merah ujung hitam 1 geup, lalu sabuk hitam (dan).
          </p>
        </div>
      )}
    </div>
  )
}
