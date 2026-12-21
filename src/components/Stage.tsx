import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../lang'
import { products } from '../products'
import { AppLink, LinkButton } from './AppLink'
import { playIntro, shouldPlayIntro } from './intro'
import { LOGO, Star } from './Logo'
import { glideTo } from '../scroll'
import { Pic, ProductOrb, Rings } from './ui'

type Scene = 'hero' | 'panas' | 'jeda' | 'dingin' | 'semua'

const HOT = 90
const COLD = 3
/**
 * Panjang adegan dalam tinggi layar: perjalanan suhu, lalu lingkarannya terbelah menjadi empat produk.
 * Dibuat rapat supaya setiap gulir langsung terlihat hasilnya, tanpa bagian yang diam.
 */
const JOURNEY = 2.4
const SPLIT_FROM = 2.05
const SPLIT_TO = 3.05
/** Ditambah sedikit jeda setelah terbelah, satu layar adegan, dan satu layar untuk ditutup bagian berikutnya. */
const TOTAL = SPLIT_TO + 0.3 + 2
/** Posisi tiap adegan untuk prefers-reduced-motion: langsung berganti, tanpa gerak di antaranya. */
const STILLS: Record<Scene, number> = { hero: 0, panas: 0.21, jeda: 0.55, dingin: 1, semua: 1 }
/** Lingkaran terakhir pada perjalanan suhu adalah Ice Bath Sungkai. Tiga lainnya keluar dari baliknya. */
const LEAD = products.findIndex((p) => p.slug === 'ice-bath-sungkai')

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from))
const smooth = (v: number) => v * v * (3 - 2 * v)

const sceneAt = (travel: number): Scene => {
  const p = travel / JOURNEY
  return p < 0.1 ? 'hero' : p < 0.42 ? 'panas' : p < 0.66 ? 'jeda' : travel < SPLIT_FROM + 0.1 ? 'dingin' : 'semua'
}

export function Stage() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const numberRef = useRef<HTMLSpanElement>(null)
  const [scene, setScene] = useState<Scene>('hero')
  const [intro, setIntro] = useState(shouldPlayIntro)

  useLayoutEffect(() => {
    const el = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = 0
    let current = -1
    let shownAll = -1

    const target = (box: DOMRect) => Math.min(SPLIT_TO, Math.max(0, (-box.top / box.height) * TOTAL))

    const ghost = el.querySelector('.orb-ghost')!
    const slots = [...el.querySelectorAll('.pick-slot')]
    const orbs = slots.map((s) => s.firstElementChild as HTMLElement)

    /** Posisi awal dan akhir lingkaran. Diukur sekali saat terbelah dimulai, dan lagi bila ukuran layar berubah. */
    let geometry: { from: DOMRect; rest: DOMRect[] } | null = null

    /** Lingkaran utama mengecil ke tempatnya, yang lain keluar dari baliknya ke tempat masing-masing. */
    const split = (all: number) => {
      if (all === 0 || all === 1) geometry = null
      if (all > 0 && all < 1) geometry ??= { from: ghost.getBoundingClientRect(), rest: slots.map((s) => s.getBoundingClientRect()) }
      const { from, rest } = geometry ?? { from: ghost.getBoundingClientRect(), rest: slots.map((s) => s.getBoundingClientRect()) }
      const home = rest[LEAD]
      const lead = smooth(span(all, 0, 0.72))
      const size = from.width / home.width
      orbs.forEach((orb, i) => {
        const out = i === LEAD ? 1 : smooth(span(all, 0.3 + Math.abs(i - LEAD) * 0.05, 0.88 + Math.abs(i - LEAD) * 0.04))
        const x = (1 - lead) * (from.left + from.width / 2 - home.left - home.width / 2) + (1 - out) * (home.left - rest[i].left)
        const y = (1 - lead) * (from.top + from.height / 2 - home.top - home.height / 2) + (1 - out) * (home.top - rest[i].top)
        orb.style.transform = all === 1 ? '' : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(1 + (1 - lead) * (size - 1)).toFixed(4)})`
        orb.style.opacity = i === LEAD || out > 0 ? '1' : '0'
      })
    }

    // Hanya nilai yang benar-benar berubah yang ditulis: menulis nilai yang sama tetap memicu gambar ulang.
    const written: Record<string, string> = {}
    const set = (name: string, value: number) => {
      const text = value.toFixed(4)
      if (written[name] === text) return
      written[name] = text
      el.style.setProperty(name, text)
    }
    const number = numberRef.current!

    const paint = (raw: number) => {
      const next = sceneAt(raw)
      const p = reduced.matches ? STILLS[next] : clamp(raw / JOURNEY)
      const all = reduced.matches ? Number(next === 'semua') : span(raw, SPLIT_FROM, SPLIT_TO)
      set('--all', all)
      // Posisi lingkaran produk hanya dihitung ulang bila tahap terbelahnya berubah.
      if (all !== shownAll) {
        shownAll = all
        el.dataset.split = String(all > 0)
        split(all)
      }
      const drop = span(p, 0.2, 0.8)
      set('--enter', smooth(span(p, 0.01, 0.22)))
      set('--drop', drop)
      set('--water', smooth(span(p, 0.55, 0.82)))
      // Bergerak terus dari awal sampai lingkarannya terbelah: bintang dan garis latar selalu mengikuti gulir.
      set('--t', reduced.matches ? p : clamp(raw / SPLIT_FROM))
      const degrees = String(Math.round(HOT + (COLD - HOT) * smooth(drop)))
      if (number.textContent !== degrees) number.textContent = degrees
      setScene(next)
    }

    const tick = (now: number) => {
      const box = el.getBoundingClientRect()
      cover(box)
      const goal = target(box)
      const dt = Math.min(now - last, 50)
      last = now
      current += (goal - current) * (1 - Math.exp(-dt / 60))
      const settled = Math.abs(goal - current) < 0.001
      if (settled) current = goal
      paint(current)
      frame = settled ? 0 : requestAnimationFrame(tick)
    }

    const cover = (box: DOMRect) => {
      const out = reduced.matches ? 0 : clamp((2 * innerHeight - box.bottom) / innerHeight)
      set('--out', out)
    }

    // Di luar layar adegan ini diam: gulir di bagian lain tidak membuatnya bekerja.
    let inView = true
    const watch = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) wake()
    })
    watch.observe(el)

    const wake = () => {
      if (frame || !inView) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const resize = () => {
      geometry = null
      shownAll = -1
      wake()
    }

    const box = el.getBoundingClientRect()
    current = target(box)
    paint(current)
    cover(box)
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      removeEventListener('scroll', wake)
      removeEventListener('resize', resize)
    }
  }, [])

  // Foto adegan berikutnya didekode lebih dulu, supaya gulir pertama tidak tersendat.
  useEffect(() => {
    ref.current!.querySelectorAll<HTMLImageElement>('.orb-photo img').forEach((img) => img.decode().catch(() => {}))
  }, [])

  useEffect(() => (intro ? playIntro(ref.current!, () => setIntro(false)) : undefined), [intro])

  /** Tombol Tab bisa sampai ke produk sebelum adegannya tiba. Bawa layarnya ke sana. */
  const revealPicks = () => {
    const el = ref.current!
    if (scene !== 'semua') glideTo(el.offsetTop + (el.offsetHeight * (SPLIT_TO + 0.05)) / TOTAL)
  }

  const panel = (name: Scene) => ({ className: 'stage-panel', 'data-on': scene === name, inert: scene !== name })

  return (
    <section ref={ref} className="stage" data-dark data-scene={scene} data-intro={intro || undefined}>
      <div className="stage-view">
        <div className="stage-bg stage-bg-heat" />
        <div className="stage-bg stage-bg-ice" />
        <div className="stage-bg stage-bg-all" />
        <span className="orb-ghost" />

        <div className="orb">
          <Rings kind="sauna" className="orb-rings" />
          <Rings kind="ice" className="orb-rings" />
          <div className="orb-zoom">
            <div className="orb-photo">
              <Pic name="hero" eager sizes="(max-width: 760px) 130vw, 1000px" alt={t('Ruang wellness dengan sauna kaca dan ice bath kayu', 'Wellness room with a glass sauna and a wooden ice bath')} />
              <Pic className="orb-sauna" name="sauna-crop" eager sizes="(max-width: 760px) 100vw, 800px" alt={t('Interior sauna kayu Sungkai dengan lampu hangat', 'Sungkai wood sauna glowing with warm light')} />
              <Pic className="orb-ice" name="ice-sungkai" eager sizes="(max-width: 760px) 100vw, 800px" alt={t('Ice bath kayu Sungkai dengan chiller', 'Sungkai wood ice bath with its chiller')} />
            </div>
            <svg className="mark mark-ring" viewBox="0 0 526 136" aria-hidden="true"><path d={LOGO.ring} /></svg>
            <svg className="mark mark-ring mark-ring-cold" viewBox="0 0 526 136" aria-hidden="true"><path d={LOGO.ring} /></svg>
            <svg className="mark mark-letters" viewBox="0 0 526 136" aria-hidden="true">
              <path data-from="62" d={LOGO.n} />
              <path data-from="-46" d={LOGO.v} />
              <path data-from="-96" d={LOGO.a} />
            </svg>
            <svg className="mark mark-star" viewBox="0 0 526 136" aria-hidden="true"><path d={LOGO.star} /></svg>
          </div>
          <div className="orb-hand"><Star /></div>
        </div>

        <h1 className="stage-title">
          <span className="line"><span>{t('Dari 90 °C', 'From 90 °C')}</span></span>{' '}
          <span className="line"><span>{t('ke 3 °C', 'to 3 °C')}</span></span>
        </h1>

        <div className="wrap stage-foot" inert={scene !== 'hero'}>
          <p>{t('Sauna dan ice bath kayu, dibuat sesuai ruang Anda.', 'Wooden saunas and ice baths, built to fit your space.')}</p>
          <span className="stage-cue">{t('Gulir', 'Scroll')}</span>
          <LinkButton light to="/katalog">{t('Lihat katalog', 'View catalogue')}</LinkButton>
        </div>

        <div className="wrap stage-story">
          <p className="stage-number" aria-hidden="true"><span ref={numberRef}>{HOT}</span><sup>°C</sup></p>
          <div className="stage-panels">
            <div {...panel('panas')}>
              <h2>{t('Panas', 'Heat')}</h2>
              <p>{t('Kabin kayu Sungkai dengan pemanas batu. Suhunya diatur dari 60 sampai 90 °C.', 'A Sungkai wood cabin with a stone heater, set anywhere from 60 to 90 °C.')}</p>
              <LinkButton light to="/katalog/sauna-sungkai">{t('Lihat sauna', 'See the sauna')}</LinkButton>
            </div>
            <div {...panel('jeda')}>
              <h2>{t('Jeda', 'Pause')}</h2>
              <p>{t('Keluar, duduk, minum air. Tubuh perlu waktu sebelum pindah dari panas ke dingin.', 'Step out, sit down, drink some water. Your body needs time between hot and cold.')}</p>
            </div>
            <div {...panel('dingin')}>
              <h2>{t('Dingin', 'Cold')}</h2>
              <p>{t('Bak kayu berinsulasi dengan chiller. Airnya dijaga di antara 3 dan 15 °C.', 'An insulated wooden tub with a chiller that holds the water between 3 and 15 °C.')}</p>
              <LinkButton light to="/katalog/ice-bath-sungkai">{t('Lihat ice bath', 'See the ice bath')}</LinkButton>
            </div>
          </div>
        </div>

        <div className="picks" onFocus={revealPicks}>
          <h2>{t('Empat produk, satu ruang', 'Four products, one room')}</h2>
          <ul>
            {products.map((product, i) => (
              <li key={product.slug} className={i === LEAD ? 'pick-lead' : undefined}>
                <AppLink to={`/katalog/${product.slug}`} className="pick">
                  <span className="pick-slot"><ProductOrb product={product} eager={i === LEAD} sizes={i === LEAD ? '(max-width: 760px) 100vw, 800px' : '(max-width: 760px) 60vw, 480px'} /></span>
                  <span className="pick-label"><strong>{t(product.name)}</strong><span>{product.temperature}</span></span>
                </AppLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
