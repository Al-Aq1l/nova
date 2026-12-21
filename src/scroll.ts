/**
 * Gulir memakai gulir bawaan browser: paling mulus, karena berjalan terpisah dari JavaScript halaman.
 * File ini hanya mengatur gulir halus ke bagian tertentu, dan menjaga fokus tombol Tab tetap terlihat.
 */
import { prefersReducedMotion } from './motion'

export function startScroll() {
  document.addEventListener('focusin', uncover)
  return () => document.removeEventListener('focusin', uncover)
}

export function glideTo(top: number) {
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** offsetTop tidak terpengaruh pergeseran parallax, jadi pendaratannya selalu tepat. */
const sectionTop = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return null
  // Bagian katalog sudah memberi jarak untuk menu di dalamnya dan mengisi penuh satu layar.
  if (el.classList.contains('index')) return el.offsetTop
  return el.offsetTop - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
}

export function glideToSection(id: string) {
  const top = sectionTop(id)
  if (top !== null) glideTo(top)
}

/** Langsung di tempat, tanpa meluncur: untuk halaman yang baru dibuka. */
export function jumpToSection(id: string) {
  const top = sectionTop(id)
  if (top !== null) window.scrollTo({ top, behavior: 'instant' })
}

/** Tombol Tab bisa mendarat di elemen yang sedang tertutup bagian berikutnya. Geser supaya terlihat. */
function uncover({ target }: FocusEvent) {
  if (!(target instanceof Element) || !target.matches(':focus-visible')) return
  const section = target.closest('main > section')
  const box = target.getBoundingClientRect()
  const front = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
  if (!section || !front || section.contains(front) || front.closest('.header')) return
  const shift = parseFloat(getComputedStyle(section).translate.split(' ')[1] ?? '0')
  glideTo(scrollY + box.top - shift - innerHeight / 2)
}
