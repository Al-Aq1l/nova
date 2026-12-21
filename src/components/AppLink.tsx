import type { MouseEvent, ReactNode } from 'react'
import { NavLink, useLocation, useNavigate, type NavLinkProps } from 'react-router-dom'
import { pageOf, sectionOf } from '../places'
import { findProduct } from '../products'
import { glideTo, glideToSection } from '../scroll'
import { preloadPic } from './ui'

const GALLERY_SIZES = '(max-width: 760px) 100vw, 520px'

/** Tautan internal: transisi antarhalaman, dan gulir halus bila tujuannya masih di halaman yang sama. */
export function AppLink({ to, onClick, ...props }: Omit<NavLinkProps, 'to'> & { to: string }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const path = to.split('?')[0]
  const section = sectionOf(path)

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || pageOf(path) !== pageOf(pathname)) return
    e.preventDefault()
    navigate(to, { preventScrollReset: true })
    if (section) glideToSection(section)
    else glideTo(0)
  }

  const warmUp = () => {
    const product = findProduct(path.split('/')[2])
    if (product) preloadPic(product.gallery[0].image, GALLERY_SIZES)
  }

  return <NavLink to={to} end viewTransition preventScrollReset={!!section} onClick={handleClick} onPointerEnter={warmUp} onFocus={warmUp} {...props} />
}

/** Tombol berisi tautan internal: kapsul polos. */
export function LinkButton({ to, light, children }: { to: string; light?: boolean; children: ReactNode }) {
  return (
    <AppLink to={to} className={light ? 'btn btn-light' : 'btn btn-solid'}>
      {children}
    </AppLink>
  )
}
