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
    <ParallaxScene className="relative overflow-hidden bg-[var(--tkd-primary-dark)] text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="parallax-layer parallax-layer--slow absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="parallax-layer parallax-layer--fast absolute right-24 top-24 h-24 w-24 rounded-full bg-[var(--tkd-gold)]/15" />
        <div className="parallax-layer parallax-layer--mid absolute -left-16 bottom-0 h-36 w-36 rounded-full border border-white/10" />
      </div>
      <div className="container-tkd relative z-10 py-14 text-center sm:py-16 md:py-20">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">{label}</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05]">{title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.9rem,1.6vw,1rem)] leading-relaxed text-white/75">{description}</p>
        {children}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-[var(--tkd-gold)]" aria-hidden="true" />
    </ParallaxScene>
  )
}
