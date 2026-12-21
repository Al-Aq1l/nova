import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Footer, Header } from './Layout'
import { Star } from './Logo'
import { pageOf } from '../places'
import { startScroll } from '../scroll'

export function Shell() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const shown = useRef(pageOf(pathname))

  useEffect(startScroll, [])

  // Pindahkan fokus ke isi halaman baru, supaya pembaca layar dan tombol Tab mulai dari sana.
  useEffect(() => {
    const page = pageOf(pathname)
    if (shown.current === page) return
    shown.current = page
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
