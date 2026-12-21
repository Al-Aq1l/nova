import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useLang } from '../lang'
import { LinkButton } from './AppLink'
import { playIntro, shouldPlayIntro } from './intro'
import { LOGO, Star } from './Logo'
import { Pic, Rings } from './ui'

type Scene = 'hero' | 'panas' | 'jeda' | 'dingin' | 'tentang'
type AboutItem = { kind: 'word'; text: string } | { kind: 'pill'; image: string; alt: string }

const HOT = 90
const COLD = 3
/**
 * Panjang adegan dalam tinggi layar: perjalanan suhu, lalu pernyataan singkat tentang NOVA.
 * Dibuat rapat supaya setiap gulir langsung terlihat hasilnya, tanpa bagian yang diam.
 */
const JOURNEY = 2.4
const ABOUT_FROM = 2.08
const ABOUT_TO = 3.25
/** Ditambah sedikit jeda setelah pernyataan tampil penuh, satu layar adegan, dan satu layar untuk ditutup bagian berikutnya. */
const TOTAL = ABOUT_TO + 0.35 + 2
/** Posisi tiap adegan untuk prefers-reduced-motion: langsung berganti, tanpa gerak di antaranya. */
const STILLS: Record<Scene, number> = { hero: 0, panas: 0.21, jeda: 0.55, dingin: 1, tentang: 1 }

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from))
const smooth = (v: number) => v * v * (3 - 2 * v)

const sceneAt = (travel: number): Scene => {
  const p = travel / JOURNEY
  return p < 0.1 ? 'hero' : p < 0.42 ? 'panas' : p < 0.66 ? 'jeda' : travel < ABOUT_FROM + 0.12 ? 'dingin' : 'tentang'
}

const words = (text: string): AboutItem[] => text.split(' ').map((word) => ({ kind: 'word', text: word }))

export function Stage() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const numberRef = useRef<HTMLSpanElement>(null)
  const [scene, setScene] = useState<Scene>('hero')
  const [intro, setIntro] = useState(shouldPlayIntro)

  const statement: AboutItem[] = [
    ...words(t('NOVA merancang sauna kayu dan ice bath sesuai ruang Anda:', 'NOVA builds wooden saunas and ice baths for your space:')),
    { kind: 'pill', image: 'sauna-sungkai-interior', alt: t('Interior sauna kayu Sungkai dengan cahaya hangat', 'Sungkai wood sauna interior with warm light') },
    ...words(t('panas untuk melepas penat,', 'proper warmth to unwind,')),
    { kind: 'pill', image: 'ice-jati', alt: t('Ice bath kayu Jati dengan chiller', 'Teak wood ice bath with its chiller') },
    ...words(t('dingin untuk menyegarkan tubuh, agar jeda terbaik ada di ruang sendiri.', 'brief cold to reset, so the quietest hour happens right where you are.')),
  ]

  useLayoutEffect(() => {
    const el = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = 0
    let current = -1

    const target = (box: DOMRect) => Math.min(ABOUT_TO, Math.max(0, (-box.top / box.height) * TOTAL))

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
      const about = reduced.matches ? Number(next === 'tentang') : span(raw, ABOUT_FROM, ABOUT_TO)
      set('--about', about)
      set('--read', reduced.matches ? Number(next === 'tentang') * 1.2 : span(about, 0.2, 0.96) * 1.18)
      const drop = span(p, 0.2, 0.8)
      set('--enter', smooth(span(p, 0.01, 0.22)))
      set('--drop', drop)
      set('--water', smooth(span(p, 0.55, 0.82)))
      // Bergerak terus dari awal sampai pernyataan muncul: bintang dan garis latar selalu mengikuti gulir.
      set('--t', reduced.matches ? p : clamp(raw / ABOUT_FROM))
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

    const box = el.getBoundingClientRect()
    current = target(box)
    paint(current)
    cover(box)
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      removeEventListener('scroll', wake)
      removeEventListener('resize', wake)
    }
  }, [])

  // Foto adegan berikutnya didekode lebih dulu, supaya gulir pertama tidak tersendat.
  useEffect(() => {
    ref.current!.querySelectorAll<HTMLImageElement>('.hero-frame img, .orb-photo img, .about-pill img').forEach((img) => img.decode().catch(() => {}))
  }, [])

  useEffect(() => (intro ? playIntro(ref.current!, () => setIntro(false)) : undefined), [intro])

  const panel = (name: Scene) => ({ className: 'stage-panel', 'data-on': scene === name, inert: scene !== name })

  return (
    <section ref={ref} className="stage" data-dark data-scene={scene} data-intro={intro || undefined}>
      <div className="stage-view">
        <div className="stage-bg stage-bg-heat" />
        <div className="stage-bg stage-bg-ice" />
        <div className="stage-bg stage-bg-about" />

        <div className="stage-hero">
          <div className="hero-ambient" aria-hidden="true">
            <Pic name="hero" eager sizes="100vw" alt="" />
          </div>
          <div className="hero-frame">
            <Pic name="hero" eager sizes="(max-width: 760px) 92vw, 62vw" alt={t('Ruang wellness dengan sauna kaca dan ice bath kayu', 'Wellness room with a glass sauna and a wooden ice bath')} />
          </div>
        </div>

        <div className="orb">
          <Rings kind="sauna" className="orb-rings" />
          <Rings kind="ice" className="orb-rings" />
          <div className="orb-zoom">
            <div className="orb-photo">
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
          <span className="line"><span>{t('Sauna kayu', 'Wooden sauna')}</span></span>{' '}
          <span className="line"><span>{t('dan ice bath.', 'and ice bath.')}</span></span>
        </h1>

        <div className="wrap stage-foot" inert={scene !== 'hero'}>
          <p>{t('Sauna dan ice bath kayu, dibuat presisi sesuai ruang Anda.', 'Wooden saunas and ice baths, built to fit your space.')}</p>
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

        <div className="about" aria-hidden={scene !== 'tentang'}>
          <p className="about-copy" style={{ '--n': statement.length } as CSSProperties}>
            {statement.map((item, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className={item.kind === 'pill' ? 'about-pill' : 'about-word'} style={{ '--i': i } as CSSProperties}>
                  {item.kind === 'pill'
                    ? <Pic name={item.image} alt={item.alt} sizes="(max-width: 760px) 96px, 160px" />
                    : item.text}
                </span>
              </Fragment>
            ))}
          </p>
          <p className="about-meta">
            <span>NOVA</span>
            <span aria-hidden="true">·</span>
            <span>{t('SAUNA KAYU & ICE BATH', 'WOODEN SAUNA & ICE BATH')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('DIBUAT SESUAI RUANG', 'BUILT TO YOUR SPACE')}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
