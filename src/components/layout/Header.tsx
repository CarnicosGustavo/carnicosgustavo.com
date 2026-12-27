import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BUSINESS, LINKS } from '../../config'

const navigation = [
  { label: 'Despiece', href: '#despiece' },
  { label: 'Obrador', href: '#obrador' },
  { label: 'Contacto', href: '#contacto' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const handleScroll = () => setCompact(window.scrollY > 24)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-cg-linea bg-cg-carbon/90 backdrop-blur-md">
      <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:h-[64px] lg:px-8">
        <a
          href="#inicio"
          className="flex min-w-0 items-center gap-2"
          aria-label={`${BUSINESS.name}, ir al inicio`}
        >
          <span className="logo-plate shrink-0 p-1">
            <img
              src="/brand/pig-head.webp"
              alt=""
              width="36"
              height="36"
              decoding="async"
              className={`object-contain transition-[width,height] duration-200 ${
                compact ? 'h-7 w-7' : 'h-9 w-9'
              }`}
            />
          </span>
          <span
            className={`whitespace-nowrap font-display font-bold uppercase leading-none tracking-[0.06em] text-cg-hueso transition-all duration-200 ${
              compact ? 'text-[0.92rem] sm:text-[1rem]' : 'text-[0.98rem] sm:text-[1.05rem] lg:text-[1.15rem]'
            }`}
          >
            {BUSINESS.name}
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegación principal">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="border-b border-transparent py-1 font-display text-sm font-semibold uppercase tracking-[0.08em] text-cg-hueso transition-colors hover:border-cg-hueso hover:bg-cg-superficie-2 hover:text-cg-hueso"
            >
              {item.label}
            </a>
          ))}
          <a href={LINKS.ordersApp} className="btn btn-primary min-h-10 px-4 text-sm">
            Hacer pedido
          </a>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={LINKS.ordersApp}
            className="btn btn-primary hidden min-h-10 px-3 text-xs sm:inline-flex"
          >
            Hacer pedido
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            className="grid h-11 w-11 shrink-0 place-items-center border border-cg-linea text-cg-hueso transition-colors hover:bg-cg-superficie-2"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            <span className="relative block h-4 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 top-0 h-px w-5 bg-current transition-transform ${
                  menuOpen ? 'translate-y-[7px] rotate-45' : ''
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-px w-5 bg-current transition-opacity ${
                  menuOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 h-px w-5 bg-current transition-transform ${
                  menuOpen ? '-translate-y-[7px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Navegación móvil"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 top-full w-full overflow-hidden border-b border-cg-linea bg-cg-carbon lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="block border-b border-cg-linea px-1 py-3 font-display text-lg font-semibold uppercase tracking-[0.08em] text-cg-hueso transition-colors hover:bg-cg-superficie-2 hover:text-cg-hueso"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={LINKS.ordersApp}
                onClick={closeMenu}
                className="btn btn-primary mt-4 w-full sm:hidden"
              >
                Hacer pedido
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
