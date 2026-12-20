import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLang, type Lang } from '../lang'
import { AppLink } from './AppLink'
import { Logo, LOGO, Star } from './Logo'
import { WaButton } from './ui'

function LangToggle() {
  const { lang, setLang } = useLang()
  const names: Record<Lang, string> = { id: 'Bahasa Indonesia', en: 'English' }
  return (
    <div className="lang" role="group" aria-label="Bahasa / Language">
      {(['id', 'en'] as const).map((l) => (
        <button key={l} type="button" lang={l} aria-label={names[l]} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

const HEADER_HEIGHT = 64
const SECTIONS = ['ukuran', 'cara-pesan', 'keamanan', 'faq']

export function Header() {
  const { t, lang } = useLang()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(pathname === '/' || pathname === '/katalog')
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('')
  const navRef = useRef<HTMLElement>(null)
  const starRef = useRef<HTMLSpanElement>(null)
  /** Setelah tautan diklik, bintang tetap di tautan itu selama halaman meluncur ke bagiannya. */
  const pickedUntil = useRef(0)

  useLayoutEffect(() => {
    setOpen(false)
    const read = () => {
      // Bagian yang saling menumpuk: yang terakhir melewati menu adalah yang terlihat di belakangnya.
      const behind = [...document.querySelectorAll('main > *, .footer')].filter((el) => el.getBoundingClientRect().top <= HEADER_HEIGHT + 2)
      setDark(!!behind.at(-1)?.hasAttribute('data-dark'))
      // Begitu bagian berikutnya sampai di bawah menu, menu butuh latar supaya isinya tidak bertabrakan.
      const stage = document.querySelector('.stage')
      if (document.querySelector('.index')) setSolid(scrollY > 24)
      else setSolid(!stage || stage.nextElementSibling!.getBoundingClientRect().top <= HEADER_HEIGHT + 2)
      const passed = SECTIONS.filter((id) => {
        const el = document.getElementById(id)
        return el && el.getBoundingClientRect().top < innerHeight * 0.4
      })
      if (performance.now() < pickedUntil.current) return
      setActive(pathname.startsWith('/katalog') ? 'katalog' : (passed.at(-1) ?? ''))
    }
    // Paling banyak sekali per frame, bukan di setiap kejadian gulir.
    let frame = 0
    const queue = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        read()
      })
    }
    // Luncuran selesai: bintang kembali mengikuti gulir.
    const landed = () => {
      pickedUntil.current = 0
      queue()
    }
    read()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('scrollend', landed)
    addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', queue)
      removeEventListener('scrollend', landed)
      removeEventListener('resize', queue)
    }
  }, [pathname])

  // Bintang kecil meluncur ke menu yang sedang aktif.
  useLayoutEffect(() => {
    const place = () => {
      const link = navRef.current!.querySelector<HTMLElement>(`[data-nav="${active}"]`)
      const star = starRef.current!
      star.dataset.on = String(!!link)
      if (link) star.style.translate = `${link.offsetLeft + link.offsetWidth / 2}px 0`
    }
    place()
    addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [active, lang])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onResize = () => innerWidth > 1080 && setOpen(false)
    addEventListener('keydown', onKey)
    addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = ''
      removeEventListener('keydown', onKey)
      removeEventListener('resize', onResize)
    }
  }, [open])

  const close = () => setOpen(false)
  const pick = (id: string) => () => {
    close()
    pickedUntil.current = performance.now() + 1800
    setActive(id)
    // Putaran kecil setiap kali diklik, juga bila tautannya sudah aktif.
    const star = starRef.current!
    star.dataset.pop = ''
    void star.offsetWidth
    star.dataset.pop = 'true'
  }
  const item = (id: string, to: string, label: string, end = true) => (
    <AppLink data-nav={id} data-on={active === id || undefined} to={to} end={end} onClick={pick(id)}>
      <Star className="nav-mark" />
      {label}
    </AppLink>
  )

  return (
    <header className="header" data-tone={dark || open ? 'dark' : 'light'} data-solid={solid}>
      <a className="skip" href="#konten">{t('Langsung ke isi', 'Skip to content')}</a>
      <div className="wrap header-row">
        <AppLink to="/" className="logo" aria-label={t('NOVA, ke beranda', 'NOVA, home')} onClick={close}><Logo /></AppLink>
        <nav id="menu" ref={navRef} className={open ? 'nav open' : 'nav'} aria-label={t('Menu utama', 'Main menu')}>
          <span ref={starRef} className="nav-star"><Star /></span>
          {item('katalog', '/katalog', t('Katalog', 'Catalogue'), false)}
          {item('ukuran', '/#ukuran', t('Ukuran', 'Sizes'))}
          {item('cara-pesan', '/#cara-pesan', t('Cara pesan', 'How to order'))}
          {item('keamanan', '/#keamanan', t('Penggunaan aman', 'Safe use'))}
          {item('faq', '/#faq', 'FAQ')}
        </nav>
        <div className="header-actions">
          <LangToggle />
          <WaButton
            className="btn-small header-wa"
            message={t('Halo NOVA, saya ingin konsultasi soal sauna dan ice bath.', 'Hello NOVA, I would like to ask about a sauna and ice bath.')}
          >
            {t('Konsultasi', 'Ask us')}
          </WaButton>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? t('Tutup', 'Close') : 'Menu'}
          </button>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  const { t } = useLang()

  return (
    <footer className="footer" data-dark>
      <div className="footer-inner">
      <div className="wrap footer-top">
        <h2>{t('Ceritakan ruang Anda', 'Tell us about your space')}</h2>
        <WaButton
          className="btn-light"
          message={t(
            'Halo NOVA, saya ingin konsultasi desain. Lokasi pemasangan: ... Perkiraan luas ruang: ...',
            'Hello NOVA, I would like a design consultation. Installation location: ... Approximate room size: ...',
          )}
        >
          {t('Chat lewat WhatsApp', 'Chat on WhatsApp')}
        </WaButton>
      </div>

      {/* Membalas intro: huruf N, V, dan A keluar dari balik O saat halaman sampai di ujung. */}
      <div className="wrap footer-mark">
        <svg viewBox="0 0 526 137" aria-hidden="true">
          <path className="mark-n" d={LOGO.n} />
          <path className="mark-v" d={LOGO.v} />
          <path className="mark-a" d={LOGO.a} />
          <circle cx="202" cy="68.5" r="66" className="mark-back" />
          <path d={LOGO.ring} />
          <path className="mark-s" d={LOGO.star} />
        </svg>
      </div>

      <div className="wrap footer-end">
        <nav aria-label={t('Menu bawah', 'Footer menu')}>
          <AppLink to="/katalog">{t('Katalog', 'Catalogue')}</AppLink>
          <AppLink to="/#ukuran">{t('Ukuran', 'Sizes')}</AppLink>
          <AppLink to="/#cara-pesan">{t('Cara pesan', 'How to order')}</AppLink>
          <AppLink to="/#faq">FAQ</AppLink>
        </nav>
        <p>© {new Date().getFullYear()} NOVA Sauna &amp; Ice Bath</p>
      </div>
      </div>
    </footer>
  )
}
