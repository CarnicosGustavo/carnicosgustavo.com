import { BUSINESS, CONTACT, LINKS } from '../config'

interface ContactProps {
  onOpenOrder: () => void
}

const mapQuery = encodeURIComponent(BUSINESS.locationLabel)
const mapUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`

export function Contact({ onOpenOrder }: ContactProps) {
  return (
    <section id="contacto" className="scroll-mt-[60px] bg-cg-carbon lg:scroll-mt-[64px]">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Contacto comercial</p>
            <h2 className="mt-4 font-display text-5xl font-bold uppercase leading-[0.88] tracking-[-0.02em] text-cg-hueso sm:text-6xl lg:text-7xl">
              Pedidos y contacto
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-cg-acero">
              Arma tu pedido desde el catálogo y envíalo por WhatsApp. También puedes encontrarnos
              en {BUSINESS.locationLabel}.
            </p>

            <div className="mt-8 grid gap-px border border-cg-linea bg-cg-linea sm:grid-cols-2">
              <article className="bg-cg-superficie p-5">
                <p className="eyebrow">Restaurantes</p>
                <p className="mt-3 text-sm leading-6 text-cg-hueso">
                  Cortes de cerdo personalizados y porcionados según sus necesidades operativas.
                </p>
              </article>
              <article className="bg-cg-superficie p-5">
                <p className="eyebrow">Carnicerías</p>
                <p className="mt-3 text-sm leading-6 text-cg-hueso">
                  Canales y cortes primarios de cerdo.
                </p>
              </article>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={LINKS.ordersApp} className="btn btn-primary">
                Hacer pedido en línea
              </a>
              <button type="button" onClick={onOpenOrder} className="btn btn-outline">
                Abrir pedido
              </button>
              <a
                href={`https://wa.me/${CONTACT.whatsappPhoneE164}`}
                className="btn btn-outline"
              >
                WhatsApp de ventas: +52 56 4633 0146
              </a>
              <a href={LINKS.googleMapsSearchUrl} className="btn btn-outline">
                Ver ubicación
              </a>
            </div>
          </div>

          <div className="min-w-0 border border-cg-linea bg-cg-superficie p-2">
            <iframe
              src={mapUrl}
              title="Ubicación"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[360px] w-full border-0 grayscale invert-[0.88] contrast-[1.08] sm:h-[440px] lg:h-full lg:min-h-[540px]"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  )
}
