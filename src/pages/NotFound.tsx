import { LinkButton } from '../components/AppLink'
import { useLang } from '../lang'

export default function NotFound() {
  const { t } = useLang()
  return (
    <div className="wrap page-head not-found">
      <title>{t('Halaman tidak ditemukan | NOVA', 'Page not found | NOVA')}</title>
      <h1>{t('Halaman ini tidak ada', 'This page does not exist')}</h1>
      <p className="lead">{t('Mungkin tautannya berubah. Semua produk kami ada di katalog.', 'The link may have changed. All our products are in the catalogue.')}</p>
      <LinkButton to="/katalog">{t('Buka katalog', 'Open catalogue')}</LinkButton>
    </div>
  )
}
