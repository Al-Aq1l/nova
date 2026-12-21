/**
 * Transisi antarhalaman dengan View Transitions API. React Router yang memulainya;
 * file ini menentukan bentuknya sebelum halaman berganti:
 * - iris  : halaman baru terbuka sebagai lingkaran dari titik klik, seperti huruf O di logo.
 * - morph : foto produk yang diklik membesar menjadi foto utama di halaman produk, dan sebaliknya.
 * Browser tanpa dukungan langsung berpindah halaman tanpa animasi.
 */
import { pageOf } from './places'
import { products } from './products'

const root = document.documentElement
const morphRule = document.head.appendChild(document.createElement('style'))
let lastPath = location.pathname
let run = 0
/** Bentuk transisi berikutnya. Baru dipasang saat transisinya dimulai, jadi tidak tertinggal bila navigasinya batal. */
let pending: (() => void) | null = null

export const rememberPath = (path: string) => {
  lastPath = path
}

const productSlug = (path: string) => products.find((p) => path === `/katalog/${p.slug}`)?.slug

const isVisible = (el: Element | null) => {
  if (!el) return false
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < innerHeight
}

const shapeOf = (path: string) => {
  if (productSlug(path)) return '16px'
  return matchMedia('(max-width: 900px)').matches ? '11px' : '14px'
}

const catalogScope = () => (matchMedia('(max-width: 900px)').matches ? '.index-thumb' : '.index-preview')

/** Elemen foto produk yang sedang terlihat di layar. */
const isShown = (slug?: string) => {
  if (!slug) return false
  const el = document.querySelector(`.gallery-main[data-pid="${slug}"], ${catalogScope()} [data-pid="${slug}"]`)
  return !!el && isVisible(el)
}

function prepare(x: number, y: number, to: string, slug?: string) {
  const from = lastPath
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const scope = catalogScope()
  pending = () => {
    root.dataset.vt = slug ? 'morph' : 'iris'
    root.style.setProperty('--x', `${x}px`)
    root.style.setProperty('--y', `${y}px`)
    root.style.setProperty('--r', `${radius}px`)
    root.style.setProperty('--shape-from', shapeOf(from))
    root.style.setProperty('--shape-to', shapeOf(to))
    morphRule.textContent = slug ? `.gallery-main[data-pid="${slug}"], ${scope} [data-pid="${slug}"]{view-transition-name:product}` : ''
  }
}

export function setupTransitions() {
  if (!('startViewTransition' in document)) return

  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest?.('a')
    if (!link || link.target || link.origin !== location.origin || pageOf(link.pathname) === pageOf(location.pathname)) return
    const slug = productSlug(link.pathname)
    const box = link.getBoundingClientRect()
    const fromKeyboard = e.detail === 0
    prepare(
      fromKeyboard ? box.x + box.width / 2 : e.clientX,
      fromKeyboard ? box.y + box.height / 2 : e.clientY,
      link.pathname,
      isShown(slug) ? slug : undefined,
    )
  }, true)

  addEventListener('popstate', () => {
    if (pageOf(location.pathname) === pageOf(lastPath)) return
    const slug = productSlug(lastPath) ?? productSlug(location.pathname)
    prepare(innerWidth / 2, innerHeight / 2, location.pathname, isShown(slug) ? slug : undefined)
  }, true)

  // React Router tidak memberi tahu kapan transisinya selesai, jadi penandanya dibersihkan dari sini.
  const start = document.startViewTransition.bind(document)
  document.startViewTransition = (update) => {
    const id = ++run
    pending?.()
    pending = null
    const transition = start(update)
    // Klik beruntun membatalkan transisi sebelumnya; itu wajar, bukan kesalahan.
    transition.ready.catch(() => {})
    transition.finished.finally(() => {
      if (id !== run) return
      delete root.dataset.vt
      morphRule.textContent = ''
    })
    return transition
  }
}
