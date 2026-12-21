import { useLayoutEffect } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { Catalog } from '../components/Catalog'
import { Star } from '../components/Logo'
import { Places } from '../components/Places'
import { RoomPlanner } from '../components/RoomPlanner'
import { SafeUse } from '../components/SafeUse'
import { Stage } from '../components/Stage'
import { Steps } from '../components/Steps'
import { depth, Rings, WaButton } from '../components/ui'
import { tx, useLang } from '../lang'
import { sectionOf } from '../places'
import { jumpToSection } from '../scroll'

const faqs = [
  [tx('Berapa harganya?', 'How much does it cost?'), tx('Harga mengikuti ukuran, material, mesin, dan fitur yang dipilih. Susun pilihan Anda di halaman produk, kirim lewat WhatsApp, dan kami balas dengan penawaran.', 'Price depends on size, materials, machinery and features. Put your selection together on a product page, send it on WhatsApp, and we will reply with a quote.')],
  [tx('Daya listrik berapa yang perlu disiapkan?', 'How much electrical power do I need?'), tx('Mesin sauna 4,5 kW untuk kabin 1 × 1 m, 6 kW untuk 1,5 × 1,5 m, dan 9 kW untuk 2 × 2 m. Ice bath rumahan memakai chiller sekitar 0,5–1 HP. Kebutuhan sirkuit diperiksa saat konsultasi.', 'The heater is 4.5 kW for a 1 × 1 m cabin, 6 kW for 1.5 × 1.5 m and 9 kW for 2 × 2 m. Home ice baths use a chiller of roughly 0.5–1 HP. We check circuit requirements during the consultation.')],
  [tx('Bisakah sauna dipasang di luar ruangan?', 'Can the sauna be installed outdoors?'), tx('Bisa. Pilih Sauna Custom dengan lokasi outdoor supaya materialnya disesuaikan dengan kondisi luar ruang.', 'Yes. Choose the Custom Sauna with an outdoor location so the materials suit outdoor conditions.')],
  [tx('Apa beda ice bath Sungkai dan Jati?', 'How do the Sungkai and teak ice baths differ?'), tx('Sungkai lebih ringan, lebih ekonomis, dan warnanya terang. Jati lebih kuat, lebih tahan lembap, dan warnanya gelap. Suhu dan insulasinya sama.', 'Sungkai is lighter, more economical and pale. Teak is stronger, more moisture resistant and dark. Temperature range and insulation are the same.')],
  [tx('Bagaimana perawatannya?', 'How do I look after it?'), tx('Keringkan kabin sauna setelah dipakai. Untuk ice bath, jalankan filtrasi dan sanitasi air secara berkala.', 'Dry the sauna cabin after use. For the ice bath, run filtration and sanitise the water regularly.')],
  [tx('Apakah ada garansi?', 'Is there a warranty?'), tx('Mesin sauna dan mesin pendingin bergaransi sesuai ketentuan. Rinciannya kami cantumkan di penawaran sebelum Anda memesan.', 'Sauna heaters and cooling units carry a warranty under our terms. The details are in your quote before you order.')],
]

let firstLoad = true

/**
 * Dibuka langsung di /ukuran dan sejenisnya (refresh, tautan yang dibagikan, atau dari halaman lain):
 * langsung berada di bagian itu. Tombol kembali/maju memakai posisi gulir yang tersimpan.
 * Tautan lama /#ukuran diganti menjadi /ukuran.
 */
function useLandOnSection() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const type = useNavigationType()

  useLayoutEffect(() => {
    const first = firstLoad
    firstLoad = false
    const old = sectionOf('/' + hash.slice(1))
    if (old) {
      navigate(`/${old}`, { replace: true, preventScrollReset: true })
      requestAnimationFrame(() => jumpToSection(old))
      return
    }
    const id = sectionOf(pathname)
    if (!id) return
    // Saat pertama dibuka, pemulih gulir React Router berjalan sesudah ini, jadi tunggu satu frame.
    if (first) requestAnimationFrame(() => jumpToSection(id))
    else if (type !== 'POP') jumpToSection(id)
    // Hanya saat beranda muncul; klik di dalam beranda sudah digulirkan oleh AppLink.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export default function Home() {
  const { t } = useLang()
  useLandOnSection()

  return (
    <>
      <title>NOVA Sauna &amp; Ice Bath</title>

      <Stage />

      <Catalog />

      <section className="band" id="ukuran"><Rings kind="sauna" className="rings-room" parallax={-0.6} /><div className="wrap"><RoomPlanner /></div></section>

      <section className="band band-places"><Places /></section>

      <section className="band band-paper" id="cara-pesan"><Steps /></section>

      <section className="band band-night" id="keamanan" data-dark><div className="wrap"><SafeUse /></div></section>

      <section className="band" id="faq">
        <Rings kind="ice" className="rings-faq" parallax={-0.6} />
        <div className="wrap faq">
          <div className="faq-side">
            <h2 className="title">{t('Yang sering ditanyakan', 'Common questions')}</h2>
            <p>{t('Pertanyaan Anda belum ada di sini?', 'Is your question not here?')}</p>
            <WaButton className="btn-line" message={t('Halo NOVA, saya ingin bertanya: ', 'Hello NOVA, I have a question: ')}>{t('Tanya langsung', 'Ask us directly')}</WaButton>
          </div>
          <div {...depth(0.18, 'enter')}>
            {faqs.map(([q, a], i) => (
              <details key={q.id} name="faq" open={i === 0}>
                <summary>{t(q)}<Star /></summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
