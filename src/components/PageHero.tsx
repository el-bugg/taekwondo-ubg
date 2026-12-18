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
    <ParallaxScene className="hero-gradient hero-texture relative overflow-hidden text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="parallax-grid parallax-grid--dark parallax-layer parallax-layer--slow absolute inset-0" />
        <div className="parallax-layer parallax-layer--mid absolute -left-16 top-0 h-56 w-56 rounded-full bg-[var(--tkd-gold)]/[0.16] blur-3xl" />
        <div className="parallax-layer parallax-layer--fast absolute -right-12 bottom-0 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-16 top-0 h-[170%] w-40 rotate-[20deg]">
          <div className="parallax-layer parallax-layer--mid h-full w-full bg-gradient-to-b from-transparent via-white/[0.06] to-transparent blur-2xl" />
        </div>
        <div className="absolute -right-10 top-0 h-[170%] w-32 -rotate-[18deg]">
          <div className="parallax-layer parallax-layer--fast h-full w-full bg-gradient-to-b from-transparent via-[var(--tkd-gold)]/[0.12] to-transparent blur-2xl" />
        </div>
        <div className="parallax-layer parallax-layer--slow absolute inset-y-0 left-5 hidden items-center xl:flex">
          <span className="hanja parallax-ghost-word parallax-ghost-word--light vertical-korean text-[2.6rem] tracking-[0.34em]">태권도</span>
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <div className="parallax-layer parallax-layer--mid h-[38rem] w-[38rem] rotate-12 rounded-[3.5rem] border border-white/[0.06]" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="parallax-layer parallax-layer--drift">
            <span className="parallax-ghost-word parallax-ghost-word--light whitespace-nowrap text-[14vw] leading-none">{label}</span>
          </div>
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <div className="parallax-layer parallax-layer--tilt h-[26rem] w-[26rem] rounded-full border border-white/10" />
        </div>
      </div>
      <div className="container-tkd relative z-10 py-14 text-center sm:py-16 md:py-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">
          {label}
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-[clamp(1.9rem,5.4vw,3.25rem)] font-semibold leading-tight">{title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.875rem,1.7vw,1rem)] leading-relaxed text-white/75">{description}</p>
        {children}
      </div>
    </ParallaxScene>
  )
}
