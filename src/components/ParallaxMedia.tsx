'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export default function ParallaxMedia({
  children,
  className = '',
  strength = 14,
}: {
  children: ReactNode
  className?: string
  strength?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const smallScreen = window.matchMedia('(max-width: 640px)')
    let frame = 0

    const update = () => {
      frame = 0
      if (reduceMotion.matches) {
        node.style.setProperty('--media-shift', '0px')
        return
      }
      const rect = node.getBoundingClientRect()
      const viewport = window.innerHeight || 1
      const progress = Math.min(Math.max((viewport / 2 - (rect.top + rect.height / 2)) / (viewport / 2), -1), 1)
      const factor = smallScreen.matches ? 0.5 : 1
      node.style.setProperty('--media-shift', `${Math.round(progress * strength * factor)}px`)
    }

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    reduceMotion.addEventListener('change', requestUpdate)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      reduceMotion.removeEventListener('change', requestUpdate)
    }
  }, [strength])

  return (
    <div ref={ref} className={`parallax-media ${className}`}>
      <div className="parallax-media__inner">{children}</div>
    </div>
  )
}
