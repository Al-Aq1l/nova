import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../lang'
import { LinkButton } from './AppLink'
import { playIntro, shouldPlayIntro } from './intro'
import { LOGO, Star } from './Logo'
import { Pic, Rings } from './ui'

type Scene = 'hero' | 'panas' | 'jeda' | 'dingin'

const HOT = 90
const COLD = 3
/** Posisi tiap adegan untuk prefers-reduced-motion: langsung berganti, tanpa gerak di antaranya. */
const STILLS: Record<Scene, number> = { hero: 0, panas: 0.32, jeda: 0.58, dingin: 1 }

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from))
const smooth = (v: number) => v * v * (3 - 2 * v)

const sceneAt = (p: number): Scene => (p < 0.13 ? 'hero' : p < 0.46 ? 'panas' : p < 0.72 ? 'jeda' : 'dingin')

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

    const target = () => {
      const box = el.getBoundingClientRect()
      // Satu layar terakhir dipakai bagian berikutnya untuk naik menutupi adegan ini.
      return clamp(-box.top / (box.height - 2 * innerHeight))
    }

    const paint = (raw: number) => {
      const next = sceneAt(raw)
      const p = reduced.matches ? STILLS[next] : raw
      const drop = span(p, 0.44, 0.76)
      el.style.setProperty('--enter', smooth(span(p, 0.01, 0.2)).toFixed(4))
      el.style.setProperty('--drop', drop.toFixed(4))
      el.style.setProperty('--water', smooth(span(p, 0.58, 0.8)).toFixed(4))
      numberRef.current!.textContent = String(Math.round(HOT + (COLD - HOT) * smooth(drop)))
      setScene(next)
    }

    const tick = (now: number) => {
      const goal = target()
      const dt = Math.min(now - last, 50)
      last = now
      current += (goal - current) * (1 - Math.exp(-dt / 85))
      const settled = Math.abs(goal - current) < 0.0004
      if (settled) current = goal
      paint(current)
      frame = settled ? 0 : requestAnimationFrame(tick)
    }

    const cover = () => {
      const box = el.getBoundingClientRect()
      const out = reduced.matches ? 0 : clamp((2 * innerHeight - box.bottom) / innerHeight)
      el.style.setProperty('--out', out.toFixed(4))
    }

    const wake = () => {
      cover()
      if (frame || target() === current) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    current = target()
    paint(current)
    cover()
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', wake)
      removeEventListener('resize', wake)
    }
  }, [])

  // Foto adegan berikutnya didekode lebih dulu, supaya gulir pertama tidak tersendat.
  useEffect(() => {
    ref.current!.querySelectorAll<HTMLImageElement>('.orb-photo img').forEach((img) => img.decode().catch(() => {}))
  }, [])

  useEffect(() => (intro ? playIntro(ref.current!, () => setIntro(false)) : undefined), [intro])

  const panel = (name: Scene) => ({ className: 'stage-panel', 'data-on': scene === name, inert: scene !== name })

  return (
    <section ref={ref} className="stage" data-dark data-scene={scene} data-intro={intro || undefined}>
      <div className="stage-view">
        <div className="stage-bg stage-bg-heat" />
        <div className="stage-bg stage-bg-ice" />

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
      </div>
    </section>
  )
}
