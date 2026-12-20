import { useEffect, useState } from 'react'
import { AppLink, LinkButton } from '../components/AppLink'
import { Star } from '../components/Logo'
import { ProductOrb } from '../components/ui'
import { useLang } from '../lang'
import { products } from '../products'

/** Diingat selama kunjungan: produk terakhir tetap terpilih saat kembali, dan animasi masuk cukup sekali. */
let remembered = 0
let visited = false

export default function Catalog() {
  const { t } = useLang()
  const [active, setActive] = useState(remembered)
  const [previous, setPrevious] = useState(-1)
  const [fresh] = useState(!visited)

  useEffect(() => {
    visited = true
  }, [])

  const show = (i: number) => {
    if (i === active) return
    remembered = i
    setPrevious(active)
    setActive(i)
  }

  return (
    <section className="index" data-dark data-kind={products[active].kind} data-fresh={fresh || undefined} data-swapped={previous >= 0 || undefined}>
      <title>{t('Katalog | NOVA Sauna & Ice Bath', 'Catalogue | NOVA Sauna & Ice Bath')}</title>
      <div className="index-bg index-bg-heat" />
      <div className="index-bg index-bg-ice" />

      <div className="index-inner">
        <h1>{t('Katalog', 'Catalogue')}</h1>
        <ul className="index-list">
          {products.map((p, i) => (
            <li key={p.slug} data-kind={p.kind} data-state={i === active ? 'on' : i === previous ? 'was' : 'off'}>
              <AppLink to={`/katalog/${p.slug}`} onPointerEnter={() => show(i)} onFocus={() => show(i)}>
                <span className="index-orb"><ProductOrb product={p} eager={i === active} sizes="(max-width: 900px) 70vw, 560px" /></span>
                <span className="index-name"><span>{t(p.name)}</span></span>
                <span className="index-meta"><Star /><span>{p.temperature}</span><span>{t(p.capacity)}</span></span>
              </AppLink>
              <div className="index-more">
                <p>{t(p.summary)}</p>
                <LinkButton light to={`/katalog/${p.slug}`}>{t('Lihat detail', 'View details')}</LinkButton>
              </div>
            </li>
          ))}
        </ul>
        <a className="text-link" href="/katalog-nova.pdf" download>{t('Unduh katalog lengkap (PDF, 18 MB)', 'Download the full catalogue (PDF, 18 MB, in Indonesian)')}</a>
      </div>
    </section>
  )
}
