import { useRef, useState } from 'react'
import { tx, useLang } from '../lang'
import { useScrollProgress } from '../motion'
import { Star } from './Logo'

const steps = [
  [tx('Konsultasi', 'Consultation'), tx('Kirim pilihan produk dari halaman katalog, atau ceritakan ruang Anda di WhatsApp. Konsultasi desainnya gratis.', 'Send your selection from the catalogue, or describe your space on WhatsApp. Design advice is free.')],
  [tx('Spesifikasi dan harga', 'Spec and price'), tx('Kami sesuaikan ukuran, layout, dan daya mesin. Dimensi, material, harga, instalasi, dan garansi dikonfirmasi sebelum Anda memesan.', 'We settle size, layout and heater power. Dimensions, materials, price, installation and warranty are confirmed before you order.')],
  [tx('Produksi dan pengiriman', 'Build and delivery'), tx('Unit dikerjakan sesuai spesifikasi yang disetujui, lalu dikirim ke lokasi Anda.', 'Your unit is built to the approved spec, then delivered to your location.')],
  [tx('Pemasangan', 'Installation'), tx('Tim kami memasang di tempat. Dukungan teknis tetap tersedia setelahnya.', 'Our team installs it on site. Technical support continues afterwards.')],
]

/** Garis baca: langkah menyala saat melewati ketinggian layar ini. */
const READING_LINE = 0.58

export function Steps() {
  const { t } = useLang()
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)

  useScrollProgress(list, (box, vh) => (vh * READING_LINE - box.top) / box.height, () => {
    const passed = [...list.current!.children].filter((li) => li.tagName === 'LI' && li.getBoundingClientRect().top < innerHeight * READING_LINE)
    setActive(Math.max(0, passed.length - 1))
  })

  return (
    <div className="wrap steps">
      <div className="steps-side">
        <h2 className="title">{t('Dari chat pertama sampai terpasang', 'From first chat to installed')}</h2>
        <p className="steps-number" aria-hidden="true">
          <span style={{ transform: `translateY(${-active * 25}%)` }}>{steps.map((_, i) => <i key={i}>{i + 1}</i>)}</span>
        </p>
      </div>
      <ol ref={list}>
        {steps.map(([title, body], i) => (
          <li key={title.id} data-on={i <= active}>
            {i === 0 && <span className="steps-star"><Star /></span>}
            <h3>{t(title)}</h3>
            <p>{t(body)}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
