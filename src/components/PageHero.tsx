import type { ReactNode } from 'react'
import ParallaxScene from '@/components/ParallaxScene'

export default function PageHero({
  label,
  title,
  description,
  children,
}: {
  label: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <ParallaxScene className="relative overflow-hidden pt-3 sm:pt-5">
      <div className="container-tkd">
        <div className="dark-surface relative overflow-hidden rounded-[1.75rem] px-6 py-14 text-center text-white shadow-[0_30px_70px_-45px_rgba(8,19,64,0.6)] sm:rounded-[2.5rem] sm:px-10 sm:py-16 md:py-20">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="parallax-layer parallax-layer--slow absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="parallax-layer parallax-layer--fast absolute right-24 top-24 h-24 w-24 rounded-full bg-[var(--tkd-gold)]/15" />
            <div className="parallax-layer parallax-layer--mid absolute -left-16 bottom-0 h-36 w-36 rounded-full border border-white/10" />
          </div>
          <div className="relative z-10">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">{label}</p>
            <h1 className="mx-auto mt-3 max-w-3xl text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05]">{title}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.9rem,1.6vw,1rem)] leading-relaxed text-white/75">{description}</p>
            {children}
          </div>
          <div className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-[var(--tkd-gold)]/70 to-transparent" aria-hidden="true" />
        </div>
      </div>
    </ParallaxScene>
  )
}
