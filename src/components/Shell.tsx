import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Footer, Header } from './Layout'
import { Star } from './Logo'
import { startParallax } from '../parallax'

export function Shell() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const shown = useRef(pathname)

  useEffect(startParallax, [pathname])

  // Pindahkan fokus ke isi halaman baru, supaya pembaca layar dan tombol Tab mulai dari sana.
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <Header />
      <main id="konten" ref={main} tabIndex={-1}><Outlet /></main>
      <Footer />
      <Star className="spark" />
      <ScrollRestoration />
    </>
  )
}
