import { useEffect, useState } from 'react'
import { AppLink, LinkButton } from './AppLink'
import { Star } from './Logo'
import { Pic } from './ui'
import { useLang } from '../lang'
import { products } from '../products'

/** Diingat selama kunjungan: produk terakhir tetap terpilih saat kembali, dan animasi masuk cukup sekali. */
let remembered = 0
let visited = false

export function Catalog() {
  const { t } = useLang()
  const [active, setActive] = useState(remembered)
  const [fresh] = useState(!visited)

  useEffect(() => {
    visited = true
  }, [])

  const show = (i: number) => {
    if (i === active) return
    remembered = i
    setActive(i)
  }

  const current = products[active]

  return (
    <section id="katalog" className="band index" data-dark data-kind={current.kind} data-fresh={fresh || undefined}>
      <div className="index-bg index-bg-heat" />
      <div className="index-bg index-bg-ice" />

      <div className="index-inner">
        <h2>{t('Katalog', 'Catalogue')}</h2>

        <div className="index-grid">
          <ul className="index-list">
            {products.map((p, i) => (
              <li key={p.slug} data-kind={p.kind} data-state={i === active ? 'on' : 'off'}>
                <AppLink to={`/katalog/${p.slug}`} className="index-row" onPointerEnter={() => show(i)} onFocus={() => show(i)}>
                  <span className="index-thumb">
                    <Pic pid={p.slug} name={p.orb} alt="" eager={i === 0} sizes="(max-width: 640px) 92vw, 46vw" />
                  </span>
                  <span className="index-name"><span>{t(p.name)}</span></span>
                  <span className="index-meta"><Star /><span>{p.temperature}</span><span>{t(p.capacity)}</span></span>
                </AppLink>
                <div className="index-mobile-more">
                  <p>{t(p.summary)}</p>
                  <LinkButton light to={`/katalog/${p.slug}`}>{t('Lihat detail', 'View details')}</LinkButton>
                </div>
              </li>
            ))}
          </ul>

          <div className="index-preview">
            <AppLink to={`/katalog/${current.slug}`} className="index-stage" aria-label={t(current.name)}>
              {products.map((p, i) => (
                <span key={p.slug} className="index-shot" data-on={i === active}>
                  <Pic
                    pid={i === active ? p.slug : undefined}
                    name={p.orb}
                    alt={t(p.gallery[0].alt)}
                    eager={i === active}
                    sizes="(max-width: 900px) 1px, 44vw"
                  />
                </span>
              ))}
            </AppLink>
            <div className="index-detail" key={current.slug}>
              <p>{t(current.summary)}</p>
              <LinkButton light to={`/katalog/${current.slug}`}>{t('Lihat detail', 'View details')}</LinkButton>
            </div>
          </div>
        </div>

        <a className="text-link" href="/katalog-nova.pdf" download>{t('Unduh katalog lengkap (PDF, 18 MB)', 'Download the full catalogue (PDF, 18 MB, in Indonesian)')}</a>
      </div>
    </section>
  )
}
