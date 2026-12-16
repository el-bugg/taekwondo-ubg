'use client'

import { useEffect, useRef, useState } from 'react'

export default function CountUp({
  value,
  duration = 1500,
  className = '',
}: {
  value: number | string
  duration?: number
  className?: string
}) {
  const numeric = typeof value === 'number' ? value : Number(String(value).replace(/[^\d]/g, ''))
  const animated = Number.isFinite(numeric) && String(value).trim() !== ''
  const [display, setDisplay] = useState(animated ? 0 : value)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!animated) return
    const node = ref.current
    if (!node) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let started = false

    const run = () => {
      if (started) return
      started = true
      if (reduced) {
        frame = requestAnimationFrame(() => setDisplay(numeric))
        return
      }
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setDisplay(Math.round(numeric * eased))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    if (reduced || !('IntersectionObserver' in window)) {
      frame = requestAnimationFrame(run)
      return () => cancelAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          run()
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [animated, duration, numeric])

  return (
    <span ref={ref} className={className}>
      {animated ? Math.round(display as number) : value}
    </span>
  )
}
