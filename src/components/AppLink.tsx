import type { MouseEvent, ReactNode } from 'react'
import { NavLink, useLocation, useNavigate, type NavLinkProps } from 'react-router-dom'
import { findProduct } from '../products'
import { preloadPic } from './ui'

const GALLERY_SIZES = '(max-width: 760px) 100vw, 520px'

export const scrollBehavior = (): ScrollBehavior =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/** Tautan internal: transisi antarhalaman, dan gulir halus bila tujuannya masih di halaman yang sama. */
export function AppLink({ to, onClick, ...props }: Omit<NavLinkProps, 'to'> & { to: string }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [path, hash] = to.split('?')[0].split('#')

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || path !== pathname) return
    e.preventDefault()
    navigate(to, { preventScrollReset: true })
    const behavior = scrollBehavior()
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior })
    else window.scrollTo({ top: 0, behavior })
  }

  const warmUp = () => {
    const product = findProduct(path.split('/')[2])
    if (product) preloadPic(product.gallery[0].image, GALLERY_SIZES)
  }

  return <NavLink to={to} end viewTransition onClick={handleClick} onPointerEnter={warmUp} onFocus={warmUp} {...props} />
}

/** Tombol berisi tautan internal: kapsul polos. */
export function LinkButton({ to, light, children }: { to: string; light?: boolean; children: ReactNode }) {
  return (
    <AppLink to={to} className={light ? 'btn btn-light' : 'btn btn-solid'}>
      {children}
    </AppLink>
  )
}
