import { useRef } from 'react'
import { tx, useLang } from '../lang'
import { useScrollProgress } from '../motion'

const discs = [
  { tone: 'hot', title: tx('Setiap sesi', 'Every session'), body: tx('Mulai dengan durasi singkat dan suhu yang nyaman. Minum cukup air, hindari alkohol, dan berhenti bila merasa tidak sehat.', 'Start short, at a comfortable temperature. Drink enough water, avoid alcohol, and stop if you feel unwell.') },
  { tone: 'rest', title: tx('Jeda dulu', 'Pause first'), body: tx('Beri jeda sebelum pindah dari panas ke dingin.', 'Take a break before moving from hot to cold.') },
  { tone: 'cold', title: tx('Di ice bath', 'In the ice bath'), body: tx('Air dingin dapat memicu cold shock. Jangan merendam wajah, menahan napas, atau berendam sendirian.', 'Cold water can trigger cold shock. Do not submerge your face, hold your breath or plunge alone.') },
]

export function SafeUse() {
  const { t } = useLang()
  const list = useRef<HTMLUListElement>(null)
  useScrollProgress(list, (box, vh) => (vh - box.top) / Math.min(vh * 0.75, box.height))

  return (
    <div className="safe">
      <div className="safe-head">
        <h2 className="title">{t('Penggunaan yang aman', 'Using it safely')}</h2>
        <p>
          <strong>{t('Tanya dokter dulu', 'Ask a doctor first')}</strong>{' '}
          {t('bila Anda hamil, memiliki kondisi jantung, tekanan darah tidak terkontrol, atau kondisi medis lain. Produk ini bukan alat atau terapi medis.', 'if you are pregnant or have a heart condition, uncontrolled blood pressure or another medical condition. These products are not medical devices or therapy.')}
        </p>
      </div>
      <ul ref={list} className="discs">
        {discs.map((d, i) => (
          <li key={d.tone} data-parallax={[0.06, 0.2, 0.34][i]} data-parallax-enter className={`disc disc-${d.tone}`}><h3>{t(d.title)}</h3><p>{t(d.body)}</p></li>
        ))}
      </ul>
    </div>
  )
}
