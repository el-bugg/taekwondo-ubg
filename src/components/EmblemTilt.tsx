'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export default function EmblemTilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    let frame = 0
    let hovered = false
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }

    const write = () => {
      node.style.setProperty('--emblem-tilt-x', `${(current.y * -9).toFixed(2)}deg`)
      node.style.setProperty('--emblem-tilt-y', `${(current.x * 11).toFixed(2)}deg`)
      node.style.setProperty('--emblem-glow-x', `${(50 + current.x * 30).toFixed(1)}%`)
      node.style.setProperty('--emblem-glow-y', `${(42 + current.y * 28).toFixed(1)}%`)
      node.style.setProperty('--emblem-shadow-x', `${(-current.x * 18).toFixed(1)}px`)
      node.style.setProperty('--emblem-shadow-y', `${(34 + current.y * -12).toFixed(1)}px`)
    }

    const tick = () => {
      frame = 0
      current.x += (target.x - current.x) * 0.12
      current.y += (target.y - current.y) * 0.12
      if (Math.abs(target.x - current.x) < 0.001) current.x = target.x
      if (Math.abs(target.y - current.y) < 0.001) current.y = target.y
      write()
      if (hovered || current.x !== target.x || current.y !== target.y) {
        frame = window.requestAnimationFrame(tick)
      }
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (reduceMotion.matches || !finePointer.matches) return
      const rect = node.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      target.x = Math.max(-1, Math.min(1, x * 2))
      target.y = Math.max(-1, Math.min(1, y * 2))
      hovered = true
      schedule()
    }

    const onLeave = () => {
      hovered = false
      target.x = 0
      target.y = 0
      schedule()
    }

    const onMotionChange = () => {
      if (!reduceMotion.matches) return
      hovered = false
      target.x = 0
      target.y = 0
      current.x = 0
      current.y = 0
      write()
    }

    node.addEventListener('pointermove', onMove)
    node.addEventListener('pointerleave', onLeave)
    reduceMotion.addEventListener('change', onMotionChange)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      node.removeEventListener('pointermove', onMove)
      node.removeEventListener('pointerleave', onLeave)
      reduceMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  return (
    <div ref={ref} className="emblem aspect-square w-full">
      {children}
    </div>
  )
}
