'use client'

import { useEffect, useRef, type CSSProperties } from 'react'

const DEPTH_PX = 32
const DEPTH_LAYERS = 48

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export default function Emblem3D({ src, alt }: { src: string; alt: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

    let frame = 0
    let lastFrameT = 0
    const hover = { x: 0, y: 0, tx: 0, ty: 0 }

    let rotY = 0
    let rotX = 0
    let velY = 0
    let dragging = false
    let pointerId = -1
    let lastX = 0
    let lastY = 0
    let dragT = 0
    let moved = 0
    let spin: { from: number; to: number; start: number; dur: number } | null = null

    const write = () => {
      const tiltX = rotX + hover.y * -8
      const tiltY = rotY + hover.x * 10
      stage.style.setProperty('--emblem-rot-x', `${tiltX.toFixed(2)}deg`)
      stage.style.setProperty('--emblem-rot-y', `${tiltY.toFixed(2)}deg`)
      const face = Math.abs(Math.cos((tiltY * Math.PI) / 180))
      root.style.setProperty('--emblem-shadow-x', `${(-hover.x * 16).toFixed(1)}px`)
      root.style.setProperty('--emblem-shadow-s', `${(0.35 + face * 0.65).toFixed(3)}`)
      root.style.setProperty('--emblem-shadow-o', `${(0.45 + face * 0.4).toFixed(3)}`)
    }

    const active = () =>
      dragging ||
      spin !== null ||
      Math.abs(velY) > 0.02 ||
      Math.abs(hover.tx - hover.x) > 0.001 ||
      Math.abs(hover.ty - hover.y) > 0.001 ||
      Math.abs(rotX) > 0.05

    const tick = (now: number) => {
      frame = 0
      const dt = lastFrameT ? Math.min(50, now - lastFrameT) : 16.67
      lastFrameT = now
      const ease = 1 - Math.pow(0.86, dt / 16.67)

      hover.x += (hover.tx - hover.x) * ease
      hover.y += (hover.ty - hover.y) * ease
      if (Math.abs(hover.tx - hover.x) < 0.001) hover.x = hover.tx
      if (Math.abs(hover.ty - hover.y) < 0.001) hover.y = hover.ty

      if (spin) {
        const p = Math.min(1, (now - spin.start) / spin.dur)
        const eased = 1 - Math.pow(1 - p, 3)
        rotY = spin.from + (spin.to - spin.from) * eased
        if (p >= 1) spin = null
      } else if (!dragging) {
        if (Math.abs(velY) > 0.02) {
          rotY += velY * (dt / 16.67)
          velY *= Math.pow(0.93, dt / 16.67)
          if (Math.abs(velY) <= 0.02) velY = 0
        }
        if (Math.abs(rotX) > 0.05) rotX += (0 - rotX) * ease * 0.6
        else rotX = 0
      }

      write()
      if (active()) frame = window.requestAnimationFrame(tick)
      else lastFrameT = 0
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onHoverMove = (event: PointerEvent) => {
      if (dragging || reduceMotion.matches || !finePointer.matches) return
      const rect = root.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      hover.tx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1)
      hover.ty = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1)
      schedule()
    }

    const onHoverLeave = () => {
      hover.tx = 0
      hover.ty = 0
      if (!reduceMotion.matches) schedule()
    }

    const endDrag = (event: PointerEvent, cancelled: boolean) => {
      if (!dragging || event.pointerId !== pointerId) return
      dragging = false
      pointerId = -1
      stage.classList.remove('is-dragging')
      if (reduceMotion.matches) {
        velY = 0
        return
      }
      if (!cancelled && moved < 8) {
        velY = 0
        spin = { from: rotY, to: rotY + 360, start: performance.now(), dur: 900 }
      }
      schedule()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (reduceMotion.matches || (event.pointerType === 'mouse' && event.button !== 0)) return
      dragging = true
      pointerId = event.pointerId
      try {
        stage.setPointerCapture(event.pointerId)
      } catch {
        // capture is best-effort
      }
      stage.classList.add('is-dragging')
      spin = null
      velY = 0
      moved = 0
      lastX = event.clientX
      lastY = event.clientY
      dragT = performance.now()
      hover.tx = 0
      hover.ty = 0
      schedule()
    }

    const onStageMove = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== pointerId) return
      const now = performance.now()
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY
      moved += Math.abs(dx) + Math.abs(dy)
      const dt = Math.max(1, now - dragT)
      rotY += dx * 0.55
      rotX = clamp(rotX - dy * 0.25, -30, 30)
      velY = clamp((dx * 0.55) / dt * 16.67, -40, 40)
      lastX = event.clientX
      lastY = event.clientY
      dragT = now
      schedule()
    }

    const onPointerUp = (event: PointerEvent) => endDrag(event, false)
    const onPointerCancel = (event: PointerEvent) => endDrag(event, true)

    const onMotionChange = () => {
      if (!reduceMotion.matches) return
      dragging = false
      spin = null
      velY = 0
      rotX = 0
      rotY = 0
      hover.x = 0
      hover.y = 0
      hover.tx = 0
      hover.ty = 0
      stage.classList.remove('is-dragging')
      write()
    }

    root.addEventListener('pointermove', onHoverMove)
    root.addEventListener('pointerleave', onHoverLeave)
    stage.addEventListener('pointerdown', onPointerDown)
    stage.addEventListener('pointermove', onStageMove)
    stage.addEventListener('pointerup', onPointerUp)
    stage.addEventListener('pointercancel', onPointerCancel)
    reduceMotion.addEventListener('change', onMotionChange)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', onHoverMove)
      root.removeEventListener('pointerleave', onHoverLeave)
      stage.removeEventListener('pointerdown', onPointerDown)
      stage.removeEventListener('pointermove', onStageMove)
      stage.removeEventListener('pointerup', onPointerUp)
      stage.removeEventListener('pointercancel', onPointerCancel)
      reduceMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  const edges = Array.from({ length: DEPTH_LAYERS }, (_, index) => {
    const f = (index + 1) / (DEPTH_LAYERS + 1)
    const z = -(f * DEPTH_PX)
    return <div key={index} className="emblem-coin-edge" style={{ transform: `translateZ(${z.toFixed(2)}px)` }} />
  })

  return (
    <div ref={rootRef} className="emblem aspect-square w-full" style={{ '--emblem-depth': `${DEPTH_PX}px` } as CSSProperties}>
      <div className="emblem-floor" aria-hidden="true" />
      <div ref={stageRef} className="emblem-3d">
        <div className="emblem-face emblem-face--back" aria-hidden="true">
          <div className="emblem-coin-rim" />
          <div className="emblem-coin-core">
            <img src={src} alt="" draggable={false} />
          </div>
        </div>
        {edges}
        <div className="emblem-face emblem-face--front">
          <div className="emblem-coin-rim" />
          <div className="emblem-coin-core">
            <img src={src} alt={alt} draggable={false} />
          </div>
        </div>
      </div>
    </div>
  )
}
