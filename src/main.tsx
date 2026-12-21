import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/gelasio/wght.css'
import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import './styles.css'
import './motion.css'
import './sections.css'
import './product.css'
import './catalog.css'
import { LangProvider } from './lang'
import { SECTIONS } from './places'
import { rememberPath, setupTransitions } from './transitions'
import { skipIntro } from './components/intro'
import { Shell } from './components/Shell'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
import NotFound from './pages/NotFound'

// Harus sebelum router dibuat, supaya tombol kembali sempat menyiapkan transisinya.
setupTransitions()
if (location.pathname !== '/') skipIntro()

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Home /> },
      ...SECTIONS.map((id) => ({ path: `/${id}`, element: <Home /> })),
      { path: '/katalog', element: <Catalog /> },
      { path: '/katalog/:slug', element: <ProductPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
router.subscribe((state) => rememberPath(state.location.pathname))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider><RouterProvider router={router} /></LangProvider>
  </StrictMode>,
)
