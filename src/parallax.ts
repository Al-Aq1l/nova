/**
 * Parallax: elemen dengan data-parallax="0.1" bergeser 10% dari jaraknya ke tengah layar.
 * Nilai positif bergerak lebih cepat dari gulir (terasa dekat), negatif lebih lambat (terasa jauh).
 * Dengan data-parallax-enter, gerakannya berhenti begitu elemen sampai di tengah layar.
 */
import { prefersReducedMotion } from './motion'

const offsets = new WeakMap<Element, number>()

export function startParallax() {
  let frame = 0
  let last = 0

  const step = (now: number) => {
    const ease = 1 - Math.exp(-Math.min(now - last, 50) / 90)
    last = now
    const still = prefersReducedMotion()
    const strength = innerWidth < 760 ? 0.6 : 1

    // Baca semua posisi dulu, baru tulis, supaya browser tidak menghitung tata letak berulang kali.
    const moves = [...document.querySelectorAll<HTMLElement | SVGElement>('[data-parallax]')].map((el) => {
      const box = el.getBoundingClientRect()
      const known = offsets.has(el)
      const current = offsets.get(el) ?? 0
      const top = box.top - current
      const reach = (innerHeight + box.height) / 2
      let distance = Math.max(-reach, Math.min(reach, top + box.height / 2 - innerHeight / 2))
      if ('parallaxEnter' in el.dataset) distance = Math.max(0, distance)
      const target = still ? 0 : distance * Number(el.dataset.parallax) * strength
      const next = known && Math.abs(target - current) > 0.1 ? current + (target - current) * ease : target
      return { el, next, moving: next !== target, changed: !known || next !== current }
    })
    for (const { el, next, changed } of moves) {
      if (!changed) continue
      offsets.set(el, next)
      el.style.translate = `0 ${next.toFixed(2)}px`
    }
    frame = moves.some((m) => m.moving) ? requestAnimationFrame(step) : 0
  }

  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  wake()
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('scroll', wake)
    removeEventListener('resize', wake)
  }
}
