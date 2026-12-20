import { useRef, useState } from 'react'
import { tx, useLang } from '../lang'
import { LOGO } from './Logo'
import { depth, Pic } from './ui'

const places = [
  { title: tx('Rumah dan villa', 'Homes and villas'), body: tx('Kabin privat dan ice bath ringkas untuk ruang personal.', 'A private cabin and a compact ice bath for personal use.'), image: 'sauna-custom' },
  { title: tx('Gym dan hotel butik', 'Gyms and boutique hotels'), body: tx('Sauna tradisional dengan area recovery dingin.', 'A traditional sauna with a cold recovery area.'), image: 'sauna-sungkai-interior' },
  { title: tx('Wellness club', 'Wellness clubs'), body: tx('Sauna kering dan ice bath berkapasitas komersial.', 'A dry sauna with commercial-capacity ice baths.'), image: 'hero' },
]

export function Places() {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  /** Foto terakhir yang dibuka berada paling atas, jadi yang lama tetap terlihat di bawahnya selama berganti. */
  const order = useRef([1, 0, 0])
  const turn = useRef(1)

  const show = (i: number) => {
    if (i === active) return
    order.current[i] = ++turn.current
    setActive(i)
  }

  return (
    <div className="wrap places">
      <div className="places-photo" {...depth(-0.3, 'wide')}>
        {places.map((p, i) => (
          <Pic key={p.image} className={i === active ? 'on' : undefined} style={{ zIndex: order.current[i] }} name={p.image} alt="" sizes="(max-width: 760px) 80vw, 420px" />
        ))}
        <svg viewBox="132 1 140 135" aria-hidden="true"><path d={LOGO.ring} /></svg>
      </div>
      <div {...depth(0.14, 'wide')}>
        <h2>{t('Sauna dan ice bath dalam satu area', 'Sauna and ice bath in one area')}</h2>
        <ul>
          {places.map((p, i) => (
            <li key={p.title.id} data-on={i === active} onPointerEnter={() => show(i)}>
              <button type="button" aria-pressed={i === active} onClick={() => show(i)}>{t(p.title)}</button>
              <p>{t(p.body)}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
