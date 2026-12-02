import type { ReactNode } from 'react'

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
    <section className="hero-gradient hero-texture relative overflow-hidden text-white">
      <div className="container-tkd py-16 text-center md:py-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--tkd-gold-light)]">
          {label}
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">{description}</p>
        {children}
      </div>
    </section>
  )
}
