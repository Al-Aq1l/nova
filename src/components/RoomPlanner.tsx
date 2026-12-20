import { useRef, useState, type PointerEvent } from 'react'
import { useLang } from '../lang'
import { useTween } from '../motion'
import { findProduct } from '../products'
import { LinkButton } from './AppLink'
import { LOGO } from './Logo'
import { CabinShapes, depth as parallax, WaButton } from './ui'

const sauna = findProduct('sauna-sungkai')!
const sizes = sauna.sizes.filter((s) => s.side)

/** Semua ukuran dalam sentimeter; 1 satuan SVG = 1 cm. */
const WIDTH = { min: 150, max: 450 }
const DEPTH = { min: 150, max: 400 }
const DOOR = 60
const TUB = { w: 90, d: 70, gap: 10 }
const METRES = [0, 100, 200, 300, 400]

const within = (v: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, Math.round(v / 10) * 10))

export function RoomPlanner() {
  const { t, lang } = useLang()
  const svg = useRef<SVGSVGElement>(null)
  const [sizeId, setSizeId] = useState(sizes[1].id)
  const [width, setWidth] = useState(300)
  const [depth, setDepth] = useState(260)
  const [withTub, setWithTub] = useState(true)
  const [dragging, setDragging] = useState(false)

  const size = sizes.find((s) => s.id === sizeId)!
  const cabin = size.side! * 100
  const drawn = useTween(cabin)
  const needWidth = cabin + (withTub ? TUB.gap + TUB.w : 0)
  const needDepth = cabin + DOOR
  const fits = width >= needWidth && depth >= needDepth

  const m = (cm: number) => (cm / 100).toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB', { maximumFractionDigits: 1 })
  const room = `${m(width)} × ${m(depth)} m`

  const drag = (e: PointerEvent<SVGGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
    setWidth(within(p.x, WIDTH))
    setDepth(within(p.y, DEPTH))
  }

  const status = fits
    ? t(`Muat, dengan sisa ${m(depth - cabin)} m di depan kabin.`, `It fits, with ${m(depth - cabin)} m left in front of the cabin.`)
    : t(`Belum muat. Butuh ruang minimal ${m(needWidth)} × ${m(needDepth)} m.`, `Not yet. You need a room of at least ${m(needWidth)} × ${m(needDepth)} m.`)

  const message = [
    t('Halo NOVA, saya ingin konsultasi untuk ruang ini:', 'Hello NOVA, I would like advice for this room:'),
    '',
    `${t('Ukuran ruang', 'Room size')}: ${room}`,
    `${t('Sauna', 'Sauna')}: ${t(sauna.name)}, ${t(size.label)}`,
    ...(withTub ? [t('Ice bath: ya, 90 × 70 cm', 'Ice bath: yes, 90 × 70 cm')] : []),
  ].join('\n')

  return (
    <div className="planner">
      <div className="planner-head">
        <h2 className="title">{t('Muat di ruang Anda?', 'Will it fit your room?')}</h2>
        <p className="lead">{t('Tarik bintang di sudut denah sampai seukuran ruang Anda, lalu pilih kabinnya.', 'Drag the star at the corner of the plan until it matches your room, then pick a cabin.')}</p>
      </div>

      <svg
        ref={svg}
        className="planner-plan"
        {...parallax(0.24, 'enter')}
        viewBox="-14 -40 494 470"
        role="img"
        aria-label={t(`Denah ruang ${room} dengan kabin ${size.label.id}. ${status}`, `Plan of a ${room} room with a ${size.label.en} cabin. ${status}`)}
        data-fits={fits}
        data-dragging={dragging}
      >
        <g className="planner-grid">
          {METRES.map((v) => <line key={`x${v}`} x1={v} x2={v} y1={0} y2={DEPTH.max} />)}
          {METRES.map((v) => <line key={`y${v}`} x1={0} x2={WIDTH.max} y1={v} y2={v} />)}
        </g>
        <rect className="planner-room" width={width} height={depth} />
        <text x={width / 2} y={-16} textAnchor="middle">{m(width)} m</text>
        <text x={width + 14} y={depth / 2} dominantBaseline="middle">{m(depth)} m</text>

        <g className="planner-tub" data-on={withTub} style={{ transform: `translate(${drawn + TUB.gap}px, 4px)` }}>
          <ellipse cx={45} cy={35} rx={45} ry={35} className="tub-wood" />
          <ellipse cx={45} cy={35} rx={37} ry={27} className="tub-water" />
          <ellipse cx={45} cy={35} rx={25} ry={17} className="tub-ripple" />
          <ellipse cx={45} cy={35} rx={12} ry={7} className="tub-ripple" />
        </g>
        <CabinShapes x={4} y={4} s={drawn} />

        <g
          className="planner-handle"
          style={{ transform: `translate(${width}px, ${depth}px)` }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            setDragging(true)
          }}
          onPointerMove={drag}
          onLostPointerCapture={() => setDragging(false)}
        >
          <circle r={38} className="handle-hit" />
          <circle r={17} className="handle-disc" />
          <path d={LOGO.star} transform="scale(0.42) translate(-201.9 -65.8)" />
        </g>
      </svg>

      <div className="planner-form">
        <fieldset className="planner-sizes">
          <legend>{t('Ukuran kabin', 'Cabin size')}</legend>
          {sizes.map((s) => (
            <label key={s.id}>
              <input type="radio" name="denah" checked={s.id === sizeId} onChange={() => setSizeId(s.id)} />
              <span>{t(s.label)}</span>
            </label>
          ))}
        </fieldset>
        <p className="planner-facts">
          {t(size.note)}, {t('mesin', 'heater')} {t(size.power!, size.power!.replace(',', '.'))}. {t(size.fits!)}.
        </p>

        <div className="planner-ranges">
          <label>
            <span>{t('Lebar ruang', 'Room width')} <output>{m(width)} m</output></span>
            <input type="range" {...WIDTH} step={10} value={width} onChange={(e) => setWidth(+e.target.value)} aria-valuetext={`${m(width)} m`} />
          </label>
          <label>
            <span>{t('Panjang ruang', 'Room length')} <output>{m(depth)} m</output></span>
            <input type="range" {...DEPTH} step={10} value={depth} onChange={(e) => setDepth(+e.target.value)} aria-valuetext={`${m(depth)} m`} />
          </label>
          <label className="planner-check">
            <input type="checkbox" checked={withTub} onChange={(e) => setWithTub(e.target.checked)} />
            <span>{t('Sekalian dengan ice bath 90 × 70 cm', 'Add a 90 × 70 cm ice bath')}</span>
          </label>
        </div>

        <p className="planner-status" data-fits={fits} aria-live="polite">{status}</p>
        <div className="planner-actions">
          <LinkButton to={`/katalog/sauna-sungkai?ukuran=${size.id}`}>{t('Pilih ukuran ini', 'Choose this size')}</LinkButton>
          <WaButton className="btn-line" message={message}>{t('Kirim denah ini', 'Send this plan')}</WaButton>
        </div>
        <p className="planner-note">{t('Pintu membuka keluar, jadi butuh sekitar 60 cm di depannya. Ukuran pastinya kami cek saat konsultasi.', 'The door opens outwards and needs about 60 cm in front. We confirm exact measurements during the consultation.')}</p>
      </div>
    </div>
  )
}
