import { useState, type CSSProperties } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AppLink } from '../components/AppLink'
import { SafeUseRows } from '../components/SafeUse'
import { Pic, picRatio, WaButton } from '../components/ui'
import { tx, useLang } from '../lang'
import { chillerAddon, findProduct, products, type Product } from '../products'
import NotFound from './NotFound'

/** Kembali ke halaman sebelumnya di situs ini (posisi gulirnya ikut kembali). Dibuka langsung dari luar: ke katalog. */
function BackButton() {
  const { t } = useLang()
  const navigate = useNavigate()
  const cameFromSite = (window.history.state?.idx ?? 0) > 0
  return (
    <button type="button" className="back" onClick={() => (cameFromSite ? navigate(-1) : navigate('/katalog', { viewTransition: true }))}>
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 10H4m5-5-5 5 5 5" /></svg>
      {t('Kembali', 'Back')}
    </button>
  )
}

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
  const [photo, setPhoto] = useState<number | null>(null)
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

  const current = product.gallery[photo ?? 0]
  const others = products.filter((p) => p.slug !== product.slug)
  const facts = [
    size.dims,
    size.power && `${t('mesin', 'heater')} ${t(size.power, size.power.replace(',', '.'))}`,
    size.fits && `${t('cocok untuk', 'suits')} ${t(size.fits).charAt(0).toLowerCase()}${t(size.fits).slice(1)}`,
  ].filter(Boolean)

  return (
    <div className={`product product-${product.kind}`}>
      <title>{`${t(product.name)} | NOVA`}</title>
      <div className="wrap">
        <div className="crumb-row">
          <BackButton />
          <nav className="crumb" aria-label={t('Lokasi halaman', 'Breadcrumb')}>
            <AppLink to="/katalog">{t('Katalog', 'Catalogue')}</AppLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t(product.name)}</span>
          </nav>
        </div>

        <div className="buy">
          <div className="gallery">
            <Pic
              key={current.image}
              className={photo === null ? 'gallery-main' : 'gallery-main swapped'}
              pid={product.slug}
              name={current.image}
              alt={t(current.alt)}
              eager
              sizes="(max-width: 760px) 100vw, 520px"
            />
            {product.gallery.length > 1 && (
              <div className="thumbs">
                {product.gallery.map((g, i) => (
                  <button key={g.image} type="button" aria-label={t(g.alt)} aria-pressed={g === current} onClick={() => setPhoto(i)}>
                    <Pic name={g.image} alt="" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="config">
            <div className="config-head">
              <h1>{t(product.name)}</h1>
              <p>{t(product.summary)}</p>
            </div>

            <fieldset>
              <legend>{t(product.sizeTitle)}</legend>
              <div className="sizes">
                {product.sizes.map((s) => (
                  <label key={s.id}>
                    <input
                      type="radio"
                      name="ukuran"
                      checked={s.id === size.id}
                      onChange={() => setParams({ ukuran: s.id }, { replace: true, preventScrollReset: true })}
                    />
                    <span>{t(s.label)}</span>
                    <small>{t(s.note)}</small>
                  </label>
                ))}
              </div>
              {facts.length > 0 && <p className="size-facts">{facts.join(', ')}</p>}
              {needsDims && (
                <label className="field">
                  {t('Ukuran ruang, bila sudah tahu', 'Room size, if you know it')}
                  <input value={dims} maxLength={80} onChange={(e) => setDims(e.target.value)} placeholder={t('Contoh: 250 × 180 × 240 cm', 'Example: 250 × 180 × 240 cm')} />
                </label>
              )}
            </fieldset>

            <fieldset>
              <legend>{t('Fitur tambahan', 'Extras')}</legend>
              <div className="chips">
                {availableAddons.map((a) => (
                  <label key={a.id}>
                    <input type="checkbox" checked={addons.includes(a.id)} onChange={() => toggleAddon(a.id)} />
                    <span>{t(a)}</span>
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
                <strong>{t(size.label)}</strong>
                {chosenAddons.length > 0 && <span>{t(`${chosenAddons.length} fitur tambahan`, `${chosenAddons.length} extra${chosenAddons.length > 1 ? 's' : ''}`)}</span>}
              </p>
              <WaButton message={message}>{t('Minta penawaran', 'Request a quote')}</WaButton>
            </div>
            <p className="hint">{t('WhatsApp terbuka dengan pilihan Anda sudah tertulis, dan masih bisa diubah sebelum dikirim.', 'WhatsApp opens with your selection already written, and you can still edit it before sending.')}</p>
          </div>
        </div>

        <section className="part">
          <div className="part-side">
            <h2>{t('Spesifikasi', 'Specifications')}</h2>
            <ul>{product.strengths.map((s) => <li key={s.id}>{t(s)}</li>)}</ul>
          </div>
          <dl className="rows">
            {product.specs.map(([k, v]) => <div key={k.id}><dt>{t(k)}</dt><dd>{t(v)}</dd></div>)}
          </dl>
        </section>

        {product.details && (
          <section className="part">
            <h2>{t('Detail pengerjaan', 'Craft details')}</h2>
            <ul className="craft">
              {product.details.map((d) => (
                <li key={d.image}><Pic name={d.image} alt="" sizes="(max-width: 760px) 50vw, 240px" />{t(d.label)}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="part">
          <h2>{t('Penggunaan yang aman', 'Using it safely')}</h2>
          <SafeUseRows />
        </section>

        <section className="part">
          <h2>{t('Produk lain', 'Other products')}</h2>
          <div className="others">
            {others.map((p) => (
              <AppLink key={p.slug} to={`/katalog/${p.slug}`} className="range-panel" style={{ '--ratio': picRatio(p.gallery[0].image) } as CSSProperties}>
                <Pic pid={p.slug} name={p.gallery[0].image} alt="" sizes="(max-width: 760px) 60vw, 300px" />
                <span className="range-label"><strong>{t(p.name)}</strong><span>{p.temperature}</span></span>
              </AppLink>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
