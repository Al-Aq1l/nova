/**
 * Intro: bintang menyala, lingkaran O tergambar, huruf N-V-A keluar dari baliknya,
 * lalu pandangan masuk ke dalam huruf O dan sampai di foto beranda.
 * Diputar sekali tiap situs dibuka di beranda. Gulir, klik, atau tombol apa pun mempercepatnya.
 */
const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const IN_OUT = 'cubic-bezier(0.72, 0, 0.14, 1)'

/** Ukuran di viewBox logo: lebar logo, titik tengah huruf O, dan diameter dalamnya. */
const LOGO_WIDTH = 526
const O_CENTER = 199.7
const O_DIAMETER = 114

let played = false

export const shouldPlayIntro = () =>
  !played && location.pathname === '/' && !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches

/** Dipanggil saat situs dibuka di halaman lain, supaya intro tidak muncul di tengah kunjungan. */
export const skipIntro = () => {
  played = true
}

export function playIntro(stage: HTMLElement, onDone: () => void) {
  const root = document.documentElement
  const one = (s: string) => stage.querySelector<HTMLElement>(s)!
  const all = (s: string) => [...stage.querySelectorAll<HTMLElement>(s)]
  const running: Animation[] = []
  let rate = 1
  let cancelled = false

  const animate = (el: Element, frames: Keyframe[], duration: number, delay = 0, easing = OUT) => {
    const a = el.animate(frames, { duration, delay, easing, fill: 'both' })
    a.playbackRate = rate
    running.push(a)
    return a
  }
  const hurry = () => {
    rate = 4
    running.forEach((a) => a.updatePlaybackRate(rate))
  }

  const finish = () => {
    if (cancelled) return
    played = true
    cleanup()
    onDone()
  }
  const cleanup = () => {
    cancelled = true
    running.forEach((a) => a.cancel())
    delete root.dataset.intro
    for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) removeEventListener(type, hurry)
  }

  // Halaman dimuat ulang dalam posisi tergulir: langsung tampilkan isinya.
  if (scrollY > 40) {
    finish()
    return cleanup
  }

  root.dataset.intro = ''
  for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(type, hurry, { passive: true })

  const zoom = one('.orb-zoom')
  const unit = zoom.offsetWidth / O_DIAMETER
  const scale = Math.min(460, innerWidth * 0.72) / (LOGO_WIDTH * unit)
  const shift = -(LOGO_WIDTH / 2 - O_CENTER) * unit * scale
  const small = `scale(${scale})`
  const centered = `translateX(${shift}px) ${small}`

  const run = async () => {
    animate(zoom, [{ transform: small }, { transform: centered }], 850, 620)
    animate(one('.mark-star path'), [{ transform: 'rotate(-90deg) scale(0)' }, { transform: 'none' }], 620, 80)
    animate(one('.mark-ring path'), [{ fill: '#f6ecdd' }, { fill: '#f6ecdd' }], 1)
    animate(one('.mark-ring'), [{ '--sweep': '0deg' }, { '--sweep': '360deg' }], 820, 260, IN_OUT)
    const letters = all('.mark-letters path').map((el, i) =>
      animate(el, [{ transform: `translateX(${el.dataset.from}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 800, 700 + i * 50),
    )

    const photo = one('.orb-photo img') as HTMLImageElement
    const ready = Promise.allSettled([photo.decode(), document.fonts.ready])
    await Promise.all([...letters.map((a) => a.finished), Promise.race([ready, new Promise((r) => setTimeout(r, 3000))])])
    if (cancelled) return

    animate(zoom, [{ transform: centered }, { transform: 'none' }], 1150, 220, IN_OUT)
    animate(one('.mark-star path'), [{ transform: 'none', opacity: 1 }, { transform: 'rotate(90deg) scale(2.4)', opacity: 0 }], 620, 200)
    animate(one('.mark-ring path'), [{ fill: '#f6ecdd' }, { fill: '#9a4719' }], 900, 520, 'linear')
    animate(one('.orb-photo'), [{ opacity: 0 }, { opacity: 1 }], 520, 480, 'linear')
    animate(photo, [{ transform: 'scale(1.35)' }, { transform: 'none' }], 1500, 400)
    all('.mark-letters path').forEach((el) => animate(el, [{ opacity: 1 }, { opacity: 0 }], 420, 620, 'linear'))
    const lines = all('.line > span').map((el, i) =>
      animate(el, [{ transform: 'translateY(110%)' }, { transform: 'none' }], 900, 980 + i * 110),
    )
    animate(one('.stage-foot'), [{ opacity: 0 }, { opacity: 1 }], 500, 1350, 'linear').ready.then(() => {
      setTimeout(() => delete root.dataset.intro, 1300 / rate)
    })
    await Promise.all(lines.map((a) => a.finished))
    await Promise.allSettled(running.map((a) => a.finished))
    finish()
  }

  // Animasi yang dibatalkan menolak promise `finished`; itu bukan kesalahan.
  run().catch(() => {})
  return cleanup
}
