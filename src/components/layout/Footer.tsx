import { BUSINESS, CONTACT, LINKS } from '../../config'

const navigation = [
  { label: 'Despiece', href: '#despiece' },
  { label: 'Obrador', href: '#obrador' },
  { label: 'Contacto', href: '#contacto' },
]

export function Footer() {
  return (
    <footer className="border-t border-cg-linea bg-cg-superficie">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 md:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-16">
        <div className="min-w-0">
          <span className="logo-plate">
            <img
              src="/brand/logo-principal.webp"
              alt={`${BUSINESS.name}, ${BUSINESS.tagline}`}
              width="180"
              height="212"
              className="h-auto w-36 object-contain sm:w-44"
              loading="lazy"
              decoding="async"
            />
          </span>
          <p className="mt-6 max-w-md font-display text-2xl font-semibold uppercase leading-tight tracking-[0.03em] text-cg-hueso sm:text-3xl">
            {BUSINESS.name}
          </p>
          <p className="mt-2 text-sm leading-6 text-cg-acero">{BUSINESS.tagline}</p>
          <p className="mt-5 font-mono text-xs uppercase tracking-[0.1em] text-cg-acero">
            {BUSINESS.locationLabel}
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <nav aria-label="Navegación del pie">
            <p className="eyebrow">Navegación</p>
            <ul className="mt-4 space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="font-display text-base font-semibold uppercase tracking-[0.06em] text-cg-hueso transition-colors hover:text-cg-rojo-vivo"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Pedidos y contacto</p>
            <ul className="mt-4 space-y-3 text-sm text-cg-acero">
              <li>
                <a
                  href={LINKS.ordersApp}
                  className="text-cg-hueso transition-colors hover:text-cg-rojo-vivo"
                >
                  Pedidos en línea
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${CONTACT.whatsappPhoneE164}`}>
                  WhatsApp de ventas
                </a>
              </li>
              <li>
                <a href={LINKS.googleMapsSearchUrl}>Ver ubicación</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-cg-linea">
        <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-6 lg:px-8">
          <p className="font-mono text-[0.68rem] uppercase leading-5 tracking-[0.08em] text-cg-acero">
            {BUSINESS.name} © 2026. Calidad que se nota en cada corte de cerdo.
          </p>
        </div>
      </div>
    </footer>
  )
}
