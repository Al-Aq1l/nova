import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/**
 * Menulis kemajuan gulir elemen (0 sampai 1) ke variabel CSS --p.
 * `measure` menerima posisi elemen dan tinggi layar. Saat gerakan dikurangi, nilainya langsung 1.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  measure: (box: DOMRect, viewport: number) => number,
  onChange?: (p: number) => void,
) {
  const latest = useRef({ measure, onChange })
  latest.current = { measure, onChange }

  useLayoutEffect(() => {
    const el = ref.current!
    let frame = 0
    const read = () => {
      frame = 0
      const p = clamp(latest.current.measure(el.getBoundingClientRect(), innerHeight))
      el.style.setProperty('--p', prefersReducedMotion() ? '1' : p.toFixed(4))
      latest.current.onChange?.(p)
    }
    const queue = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
    }
  }, [ref])
}

/** Angka yang bergerak halus ke nilai barunya. Perubahan di tengah jalan melanjutkan dari posisi terakhir. */
export function useTween(value: number, duration = 480) {
  const [shown, setShown] = useState(value)
  const current = useRef(value)

  useEffect(() => {
    const from = current.current
    if (from === value) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = prefersReducedMotion() ? 1 : clamp((now - start) / duration)
      current.current = from + (value - from) * (1 - (1 - t) ** 4)
      setShown(current.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return shown
}
