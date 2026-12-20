import { AppLink } from '../components/AppLink'
import { Pic, Rings } from '../components/ui'
import { tx, useLang } from '../lang'
import { products } from '../products'

const groups = [
  { kind: 'sauna', title: tx('Sauna', 'Saunas') },
  { kind: 'ice', title: tx('Ice bath', 'Ice baths') },
] as const

export default function Catalog() {
  const { t } = useLang()
  return (
    <>
      <title>{t('Katalog | NOVA Sauna & Ice Bath', 'Catalogue | NOVA Sauna & Ice Bath')}</title>
      <div className="wrap page-head">
        <h1>{t('Katalog', 'Catalogue')}</h1>
        <p className="lead">{t('Buka salah satu produk untuk memilih ukuran dan fitur, lalu kirim pilihan itu lewat WhatsApp untuk mendapat penawaran.', 'Open a product to choose its size and features, then send the selection on WhatsApp to get a quote.')}</p>
        <a className="text-link" href="/katalog-nova.pdf" download>{t('Unduh katalog lengkap (PDF, 18 MB)', 'Download the full catalogue (PDF, 18 MB, in Indonesian)')}</a>
      </div>
      {groups.map((g) => (
        <section key={g.kind} id={g.kind} className={`band band-${g.kind}`}>
          <Rings kind={g.kind} className="rings-right" parallax={-0.35} />
          <div className="wrap">
            <h2>{t(g.title)}</h2>
            <div className={`pair pair-${g.kind}`}>
              {products.filter((p) => p.kind === g.kind).map((p, i) => (
                <article key={p.slug}>
                  <Pic pid={p.slug} name={p.gallery[0].image} alt={t(p.gallery[0].alt)} eager={g.kind === 'sauna' && i < 2} sizes="(max-width: 700px) 100vw, 640px" />
                  <h3><AppLink to={`/katalog/${p.slug}`}>{t(p.name)}</AppLink></h3>
                  <p>{t(p.summary)}</p>
                  <dl className="facts">
                    <div><dt>{t('Suhu', 'Temperature')}</dt><dd>{p.temperature}</dd></div>
                    <div><dt>{t('Kapasitas', 'Capacity')}</dt><dd>{t(p.capacity)}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  )
}
