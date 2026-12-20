import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { AppLink } from '../components/AppLink'
import { SafeUse } from '../components/SafeUse'
import { CabinPlan, Pic, Rings, WaButton } from '../components/ui'
import { tx, useLang } from '../lang'
import { chillerAddon, findProduct, products, type Product } from '../products'
import NotFound from './NotFound'

const venues = [
  tx('Rumah', 'Home'),
  tx('Villa', 'Villa'),
  tx('Gym', 'Gym'),
  tx('Hotel atau spa', 'Hotel or spa'),
  tx('Wellness club', 'Wellness club'),
]

export default function ProductPage() {
  const product = findProduct(useParams().slug)
  return product ? <Detail key={product.slug} product={product} /> : <NotFound />
}

function Detail({ product }: { product: Product }) {
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const [photo, setPhoto] = useState(0)
  const [addons, setAddons] = useState<string[]>([])
  const [venue, setVenue] = useState('')
  const [city, setCity] = useState('')
  const [dims, setDims] = useState('')

  const size = product.sizes.find((s) => s.id === params.get('ukuran')) ?? product.sizes[0]
  const needsDims = size.id === 'custom' || product.slug === 'sauna-custom'
  const availableAddons = size.includedCooling ? product.addons.filter((a) => a.id !== chillerAddon.id) : product.addons
  const chosenAddons = availableAddons.filter((a) => addons.includes(a.id))
  const chosenVenue = venues.find((v) => v.id === venue)

  const toggleAddon = (id: string) =>
    setAddons((list) => (list.includes(id) ? list.filter((a) => a !== id) : [...list, id]))

  const sizeText = [t(size.label), size.dims && `(${size.dims})`].filter(Boolean).join(' ')
  const lines: [string, string | false | undefined][] = [
    [t('Produk', 'Product'), t(product.name)],
    [t(product.sizeTitle), sizeText],
    [t('Pendingin', 'Cooling'), size.includedCooling && t(size.includedCooling)],
    [t('Ukuran ruang', 'Room size'), needsDims && dims.trim()],
    [t('Fitur tambahan', 'Extras'), chosenAddons.map((a) => t(a)).join(', ')],
    [t('Dipasang di', 'Installed at'), [chosenVenue && t(chosenVenue), city.trim()].filter(Boolean).join(', ')],
  ]
  const message = [
    t('Halo NOVA, saya ingin minta penawaran untuk:', 'Hello NOVA, I would like a quote for:'),
    '',
    ...lines.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
    '',
    t('Mohon info harga dan waktu pengerjaannya. Terima kasih.', 'Please let me know the price and lead time. Thank you.'),
  ].join('\n')

  const current = product.gallery[photo]
  const others = products.filter((p) => p.slug !== product.slug)

  return (
    <div className={`product product-${product.kind}`}>
      <title>{`${t(product.name)} | NOVA`}</title>
      <Rings kind={product.kind} className="rings-right" parallax={-0.35} />
      <div className="wrap">
        <nav className="crumb" aria-label={t('Lokasi halaman', 'Breadcrumb')}>
          <AppLink to="/katalog">{t('Katalog', 'Catalogue')}</AppLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{t(product.name)}</span>
        </nav>

        <div className="buy">
          <div className="gallery">
            <Pic key={current.image} className="gallery-main" pid={product.slug} name={current.image} alt={t(current.alt)} eager sizes="(max-width: 760px) 100vw, 520px" />
            {product.gallery.length > 1 && (
              <div className="thumbs">
                {product.gallery.map((g, i) => (
                  <button key={g.image} type="button" aria-label={t(g.alt)} aria-pressed={i === photo} onClick={() => setPhoto(i)}>
                    <Pic name={g.image} alt="" sizes="110px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="config">
            <h1>{t(product.name)}</h1>
            <p className="lead">{t(product.summary)}</p>

            <fieldset>
              <legend>{t(product.sizeTitle)}</legend>
              <div className="options">
                {product.sizes.map((s) => (
                  <label key={s.id} className="option">
                    <input
                      type="radio"
                      name="ukuran"
                      checked={s.id === size.id}
                      onChange={() => setParams({ ukuran: s.id }, { replace: true, preventScrollReset: true })}
                    />
                    <span><strong>{t(s.label)}</strong><small>{t(s.note)}</small></span>
                  </label>
                ))}
              </div>
              {size.side && (
                <div className="size-detail">
                  <CabinPlan side={size.side} label={t(`Denah kabin ${size.label.id}`, `Floor plan of the ${size.label.en} cabin`)} />
                  <dl>
                    <div><dt>{t('Dimensi (P × L × T)', 'Dimensions (L × W × H)')}</dt><dd>{size.dims}</dd></div>
                    <div><dt>{t('Mesin sauna', 'Heater')}</dt><dd>{t(size.power!, size.power!.replace(',', '.'))}</dd></div>
                    <div><dt>{t('Cocok untuk', 'Suits')}</dt><dd>{t(size.fits!)}</dd></div>
                  </dl>
                </div>
              )}
              {needsDims && (
                <label className="field">
                  {t('Ukuran ruang, bila sudah tahu', 'Room size, if you know it')}
                  <input value={dims} maxLength={80} onChange={(e) => setDims(e.target.value)} placeholder={t('Contoh: 250 × 180 × 240 cm', 'Example: 250 × 180 × 240 cm')} />
                </label>
              )}
            </fieldset>

            <fieldset>
              <legend>{t('Fitur tambahan', 'Extras')}</legend>
              <div className="checks">
                {availableAddons.map((a) => (
                  <label key={a.id}>
                    <input type="checkbox" checked={addons.includes(a.id)} onChange={() => toggleAddon(a.id)} />
                    {t(a)}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="field-row">
              <label className="field">
                {t('Dipasang di', 'Installed at')}
                <select value={venue} onChange={(e) => setVenue(e.target.value)}>
                  <option value="">{t('Belum ditentukan', 'Not decided yet')}</option>
                  {venues.map((v) => <option key={v.id} value={v.id}>{t(v)}</option>)}
                </select>
              </label>
              <label className="field">
                {t('Kota (opsional)', 'City (optional)')}
                <input value={city} maxLength={60} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
              </label>
            </div>

            <div className="send">
              <p>
                <strong>{sizeText}</strong>
                {chosenAddons.length > 0 && <span>{t(`${chosenAddons.length} fitur tambahan`, `${chosenAddons.length} extra${chosenAddons.length > 1 ? 's' : ''}`)}</span>}
              </p>
              <WaButton message={message}>{t('Minta penawaran', 'Request a quote')}</WaButton>
            </div>
            <p className="hint">{t('WhatsApp terbuka dengan pilihan di atas sudah tertulis. Anda bisa mengubahnya sebelum mengirim.', 'WhatsApp opens with your selection already written. You can edit it before sending.')}</p>
          </div>
        </div>

        <div className="specs">
          <div>
            <h2>{t('Spesifikasi', 'Specifications')}</h2>
            <ul className="plain">{product.strengths.map((s) => <li key={s.id}>{t(s)}</li>)}</ul>
          </div>
          <dl>
            {product.specs.map(([k, v]) => <div key={k.id}><dt>{t(k)}</dt><dd>{t(v)}</dd></div>)}
          </dl>
        </div>

        {product.details && (
          <section className="craft">
            <h2>{t('Detail pengerjaan', 'Craft details')}</h2>
            <ul>
              {product.details.map((d) => (
                <li key={d.image}><Pic name={d.image} alt="" sizes="(max-width: 700px) 50vw, 400px" />{t(d.label)}</li>
              ))}
            </ul>
          </section>
        )}

        <SafeUse />

        <section className="others">
          <h2>{t('Produk lain', 'Other products')}</h2>
          <ul>
            {others.map((p) => (
              <li key={p.slug}>
                <AppLink to={`/katalog/${p.slug}`}>
                  <Pic pid={p.slug} name={p.gallery[0].image} alt="" sizes="(max-width: 700px) 100px, 400px" />
                  <span>{t(p.name)}</span>
                </AppLink>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
