import { tx, useLang } from '../lang'
import { depth } from './ui'

const discs = [
  { tone: 'hot', title: tx('Setiap sesi', 'Every session'), body: tx('Mulai dengan durasi singkat dan suhu yang nyaman. Minum cukup air, hindari alkohol, dan berhenti bila merasa tidak sehat.', 'Start short, at a comfortable temperature. Drink enough water, avoid alcohol, and stop if you feel unwell.') },
  { tone: 'rest', title: tx('Jeda dulu', 'Pause first'), body: tx('Beri jeda sebelum pindah dari panas ke dingin.', 'Take a break before moving from hot to cold.') },
  { tone: 'cold', title: tx('Di ice bath', 'In the ice bath'), body: tx('Air dingin dapat memicu cold shock. Jangan merendam wajah, menahan napas, atau berendam sendirian.', 'Cold water can trigger cold shock. Do not submerge your face, hold your breath or plunge alone.') },
]

const askDoctor = {
  title: tx('Tanya dokter dulu', 'Ask a doctor first'),
  body: tx('bila Anda hamil, memiliki kondisi jantung, tekanan darah tidak terkontrol, atau kondisi medis lain. Produk ini bukan alat atau terapi medis.', 'if you are pregnant or have a heart condition, uncontrolled blood pressure or another medical condition. These products are not medical devices or therapy.'),
}

/** Versi ringkas untuk halaman produk. */
export function SafeUseRows() {
  const { t } = useLang()
  const doctor = t(askDoctor.body)
  return (
    <dl className="rows">
      <div><dt>{t(askDoctor.title)}</dt><dd>{doctor[0].toUpperCase() + doctor.slice(1)}</dd></div>
      {discs.map((d) => <div key={d.tone}><dt>{t(d.title)}</dt><dd>{t(d.body)}</dd></div>)}
    </dl>
  )
}

export function SafeUse() {
  const { t } = useLang()

  return (
    <div className="safe">
      <div className="safe-head">
        <h2 className="title">{t('Penggunaan yang aman', 'Using it safely')}</h2>
        <p>
          <strong>{t(askDoctor.title)}</strong>{' '}
          {t(askDoctor.body)}
        </p>
      </div>
      <ul className="discs">
        {discs.map((d, i) => (
          <li key={d.tone} {...depth([0.12, 0.4, 0.7][i], 'enter')} className={`disc disc-${d.tone}`}><h3>{t(d.title)}</h3><p>{t(d.body)}</p></li>
        ))}
      </ul>
    </div>
  )
}
