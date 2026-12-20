import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'id' | 'en'
export type Text = { id: string; en: string }
export const tx = (id: string, en: string): Text => ({ id, en })

const STORAGE_KEY = 'nova-lang'

const readLang = (): Lang => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'id',
  setLang: () => {},
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Mode privat: pilihan bahasa berlaku sampai tab ditutup.
    }
  }, [lang])

  return <LangContext value={{ lang, setLang }}>{children}</LangContext>
}

export function useLang() {
  const { lang, setLang } = useContext(LangContext)
  const t = (id: string | Text, en?: string) =>
    typeof id === 'string' ? (lang === 'id' ? id : (en ?? id)) : id[lang]
  return { lang, setLang, t }
}
