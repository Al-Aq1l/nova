import { useRef, useState } from 'react'
import { tx, useLang } from '../lang'
import { prefersReducedMotion } from '../motion'
import { Pic } from './ui'

const places = [
  {
    title: tx('Rumah dan villa', 'Homes and villas'),
    body: tx('Kabin sauna privat dan ice bath ringkas untuk ruang personal.', 'A private sauna cabin and a compact ice bath for personal use.'),
    image: 'place-villa',
    alt: tx('Area sauna dan ice bath di halaman rumah atau villa tropis modern', 'Sauna and ice bath area in a modern tropical home or villa courtyard'),
  },
  {
    title: tx('Gym dan hotel butik', 'Gyms and boutique hotels'),
    body: tx('Sauna tradisional dengan area recovery dingin yang menyatu dengan ruang latihan.', 'A traditional sauna with a cold recovery zone integrated with the training space.'),
    image: 'place-gym',
    alt: tx('Ruang recovery gym dan hotel butik dengan sauna kaca dan ice bath', 'Boutique hotel and gym recovery room with a glass sauna and an ice bath'),
  },
  {
    title: tx('Wellness club', 'Wellness clubs'),
    body: tx('Sauna kering dan ice bath berkapasitas komersial untuk sesi rutin harian.', 'A dry sauna and commercial-capacity ice baths built for daily sessions.'),
    image: 'place-wellness',
    alt: tx('Ruang wellness club komersial dengan sauna luas dan dua unit ice bath', 'Commercial wellness club with a spacious sauna and two ice baths'),
  },
]

export function Places() {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  const go = (index: number) => {
    const next = (index + places.length) % places.length
    setActive(next)
    const track = trackRef.current
    if (!track) return
    track.scrollTo({
      left: next * track.clientWidth,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  const onScroll = () => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const track = trackRef.current
      if (!track || !track.clientWidth) return
      const index = Math.round(track.scrollLeft / track.clientWidth)
      if (index >= 0 && index < places.length) setActive(index)
    })
  }

  return (
    <div className="wrap places" role="region" aria-roledescription="carousel" aria-label={t('Sauna dan ice bath dalam satu area', 'Sauna and ice bath in one area')}>
      <div className="places-head">
        <h2 className="title">{t('Sauna dan ice bath dalam satu area', 'Sauna and ice bath in one area')}</h2>
        <div className="places-nav">
          <span className="places-count" aria-live="polite">
            {String(active + 1).padStart(2, '0')} / {String(places.length).padStart(2, '0')}
          </span>
          <button type="button" className="places-btn" aria-label={t('Slide sebelumnya', 'Previous slide')} onClick={() => go(active - 1)}>
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12.5 5 7.5 10l5 5" />
            </svg>
          </button>
          <button type="button" className="places-btn" aria-label={t('Slide berikutnya', 'Next slide')} onClick={() => go(active + 1)}>
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7.5 5 12.5 10l-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={trackRef} className="places-track" onScroll={onScroll} tabIndex={0} onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1)
        if (e.key === 'ArrowLeft') go(active - 1)
      }}>
        {places.map((p, i) => (
          <figure key={p.image} className="places-slide">
            <div className="places-media">
              <Pic name={p.image} alt={t(p.alt)} eager={i === 0} sizes="(max-width: 760px) 92vw, min(92vw, 1120px)" />
            </div>
            <figcaption className="places-caption">
              <span className="places-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t(p.title)}</h3>
              <p>{t(p.body)}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="places-tabs" role="tablist" aria-label={t('Pilih area pemasangan', 'Choose installation area')}>
        {places.map((p, i) => (
          <button key={p.title.id} type="button" role="tab" aria-selected={i === active} data-on={i === active} onClick={() => go(i)}>
            <span className="places-num">{String(i + 1).padStart(2, '0')}</span>
            <strong>{t(p.title)}</strong>
            <span>{t(p.body)}</span>
          </button>
        ))}
      </div>

      <div className="places-dots" aria-hidden="true">
        {places.map((p, i) => (
          <span key={p.image} data-on={i === active} />
        ))}
      </div>
    </div>
  )
}
