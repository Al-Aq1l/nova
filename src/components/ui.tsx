import type { CSSProperties, ReactNode } from 'react'
import images from '../images.json'
import { waLink } from '../config'
import type { Product } from '../products'
import { LOGO } from './Logo'

type ImageName = keyof typeof images

const picUrl = (name: string, width: number) => `/images/${name}-${width}.webp`
const picSrcSet = (name: string) => images[name as ImageName].ws.map((w) => `${picUrl(name, w)} ${w}w`).join(', ')

export const picRatio = (name: string) => images[name as ImageName].w / images[name as ImageName].h

export function preloadPic(name: string, sizes: string) {
  const img = new Image()
  img.sizes = sizes
  img.srcset = picSrcSet(name)
}

/**
 * Parallax: elemen bergeser `value` kali jaraknya ke tengah layar. Positif terasa dekat, negatif terasa jauh.
 * 'enter' berhenti begitu elemen sampai di tengah layar; 'wide' diam di ponsel. Gerakannya dihitung CSS di src/sections.css.
 */
export const depth = (value: number, mode: 'enter' | 'wide' | '' = '') => ({
  'data-parallax': mode,
  style: { '--depth': value } as CSSProperties,
})

export function Pic({ name, alt, sizes, eager, className, pid, style }: {
  style?: CSSProperties
  /** Slug produk, untuk transisi foto antarhalaman. */
  pid?: string
  name: string
  alt: string
  sizes: string
  eager?: boolean
  className?: string
}) {
  const { w, h } = images[name as ImageName]
  return (
    <img
      className={className}
      style={style}
      data-pid={pid}
      src={picUrl(name, w)}
      srcSet={picSrcSet(name)}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
    />
  )
}

/** Foto produk di dalam huruf O logo: cincin hangat untuk sauna, dingin untuk ice bath. */
export function ProductOrb({ product, sizes, eager }: { product: Product; sizes: string; eager?: boolean }) {
  return (
    <span className={`porb porb-${product.kind}`}>
      <Pic pid={product.slug} name={product.orb} alt="" sizes={sizes} eager={eager} />
      <svg viewBox="132 1 140 135" aria-hidden="true"><path d={LOGO.ring} /></svg>
    </span>
  )
}

export function WaButton({ message, children, className = '' }: {
  message: string
  children: ReactNode
  className?: string
}) {
  return (
    <a className={`btn btn-solid ${className}`} href={waLink(message)} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
        <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Zm0 0a5 5 0 0 0 5 5m0 0h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1Z" />
      </svg>
      {children}
    </a>
  )
}

const ringPath = (index: number, flat: boolean) => {
  const radius = 14 + index * 17
  const points = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2
    const wobble = flat ? 1 : 1 + 0.07 * Math.sin(2 * a + index * 0.16) + 0.045 * Math.cos(3 * a - index * 0.22)
    const x = 300 + Math.cos(a) * radius * wobble
    const y = 300 + Math.sin(a) * radius * wobble * (flat ? 0.42 : 1)
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

const woodRings = Array.from({ length: 17 }, (_, i) => ringPath(i, false)).join('')
const waterRings = Array.from({ length: 17 }, (_, i) => ringPath(i, true)).join('')

/** Garis lingkar tahun kayu (hangat) dan riak air (dingin) dari katalog cetak. */
export function Rings({ kind, className = '', parallax }: { kind: 'sauna' | 'ice'; className?: string; parallax?: number }) {
  return (
    <svg className={`rings rings-${kind} ${className}`} viewBox="0 0 600 600" aria-hidden="true" {...(parallax === undefined ? {} : depth(parallax))}>
      <path d={kind === 'sauna' ? woodRings : waterRings} fill="none" stroke="currentColor" />
    </svg>
  )
}

/** Kabin tampak atas, 100 satuan = 1 meter. Pintunya membuka ke bawah. */
export function CabinShapes({ x, y, s }: { x: number; y: number; s: number }) {
  const bench = s * 0.36
  const door = Math.min(60, s * 0.6)
  const heater = 26
  return (
    <>
      <rect x={x} y={y} width={s} height={s} className="plan-wall" />
      <rect x={x + 6} y={y + 6} width={s - 12} height={bench} className="plan-bench" />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={x + 6} x2={x + s - 6} y1={y + 6 + bench * f} y2={y + 6 + bench * f} className="plan-slat" />
      ))}
      <rect x={x + 8} y={y + s - 8 - heater} width={heater} height={heater} className="plan-heater" />
      <line x1={x + s - 8 - door} x2={x + s - 8} y1={y + s} y2={y + s} className="plan-gap" />
      <path d={`M${x + s - 8} ${y + s}v${door}A${door} ${door} 0 0 1 ${x + s - 8 - door} ${y + s}`} className="plan-door" />
    </>
  )
}
