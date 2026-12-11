'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export default function ParallaxScene({
  children,
  className = '',
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const scene = ref.current
    if (!scene) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const smallScreen = window.matchMedia('(max-width: 640px)')
    let frame = 0

    const update = () => {
      frame = 0

      if (reduceMotion.matches) {
        scene.style.setProperty('--parallax-slow', '0px')
        scene.style.setProperty('--parallax-mid', '0px')
        scene.style.setProperty('--parallax-fast', '0px')
        scene.style.setProperty('--parallax-lift', '0px')
        scene.style.setProperty('--parallax-tilt', '0px')
        scene.style.setProperty('--parallax-rotate', '0deg')
        scene.style.setProperty('--parallax-drift', '0px')
        scene.style.setProperty('--parallax-soft-up', '0px')
        scene.style.setProperty('--parallax-soft-down', '0px')
        return
      }

      const rect = scene.getBoundingClientRect()
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1)
      const strength = smallScreen.matches ? 0.55 : 1

      scene.style.setProperty('--parallax-slow', `${Math.round(progress * 34 * strength)}px`)
      scene.style.setProperty('--parallax-mid', `${Math.round(progress * 68 * strength)}px`)
      scene.style.setProperty('--parallax-fast', `${Math.round(progress * 108 * strength)}px`)
      scene.style.setProperty('--parallax-lift', `${Math.round(progress * -38 * strength)}px`)
      scene.style.setProperty('--parallax-tilt', `${Math.round(progress * 54 * strength)}px`)
      scene.style.setProperty('--parallax-rotate', `${(progress * 7 * strength).toFixed(2)}deg`)
      scene.style.setProperty('--parallax-drift', `${Math.round(progress * -52 * strength)}px`)
      scene.style.setProperty('--parallax-soft-up', `${Math.round(progress * 18 * strength)}px`)
      scene.style.setProperty('--parallax-soft-down', `${Math.round(progress * -16 * strength)}px`)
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
  }, [])

  return (
    <section ref={ref} id={id} className={`parallax-scene ${className}`}>
      {children}
    </section>
  )
}
