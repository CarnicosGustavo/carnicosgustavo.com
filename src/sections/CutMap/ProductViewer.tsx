import { useEffect, useMemo, useRef, useState } from 'react'

import { CONTACT, LINKS } from '../../config'
import type { Product } from '../../data/products'
import { ZONES } from '../../data/zones'
import { buildWhatsAppUrl } from '../../features/order/whatsapp'
import type { OrderItem } from '../../features/order/useOrder'
import { ZoneSilhouette } from './CarcassDiagram'

export function ProductViewer(props: {
  product: Product
  items: OrderItem[]
  onAdd: (product: Product) => void
  onClose: () => void
}) {
  const { product, items, onAdd, onClose } = props
  const [announcement, setAnnouncement] = useState('')
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const currentQuantity = useMemo(
    () =>
      items
        .filter((item) => item.productId === product.id)
        .reduce((total, item) => total + item.quantity, 0),
    [items, product.id],
  )

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  const handleAdd = (): void => {
    onAdd(product)
    setAnnouncement(
      `${product.name} agregado al pedido. Cantidad actual: ${currentQuantity + 1}.`,
    )
  }

  const whatsappUrl = buildWhatsAppUrl({
    phoneE164: CONTACT.whatsappPhoneE164,
    message: `Hola, quiero cotizar: ${product.name}.`,
  })

  const zone = ZONES.find((item) => item.id === product.zone)
  const unitLabel = product.defaultUnit === 'KG' ? 'kg' : 'pza'

  return (
    <div
      data-product-viewer="true"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      tabIndex={-1}
      className="flex h-full min-h-0 flex-col bg-cg-superficie text-cg-hueso"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-cg-linea px-4 py-2.5">
        <p className="eyebrow">Ficha técnica</p>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="shrink-0 border border-cg-linea px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cg-acero transition-colors hover:border-cg-hueso hover:text-cg-hueso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cg-hueso focus-visible:ring-offset-2 focus-visible:ring-offset-cg-superficie"
        >
          Cerrar
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="border-b border-cg-linea bg-cg-carbon p-3">
          {product.imageUrl !== undefined ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              decoding="async"
              className="mx-auto h-[190px] w-full max-w-sm object-contain sm:h-[240px] lg:h-[clamp(180px,32svh,320px)]"
            />
          ) : (
            <div className="flex h-[190px] w-full items-center justify-center bg-cg-carbon sm:h-[240px] lg:h-[clamp(180px,32svh,320px)]">
              <ZoneSilhouette
                zone={product.zone}
                className="h-full w-full max-h-[240px] text-cg-hueso lg:max-h-[320px]"
              />
            </div>
          )}
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div>
            <p className="eyebrow mb-2">{zone?.label ?? 'Zona'}</p>
            <h2 className="font-display text-3xl font-semibold uppercase leading-[0.92] tracking-[0.03em] text-cg-hueso sm:text-4xl">
              {product.name}
            </h2>
          </div>

          <dl className="grid grid-cols-2 border-y border-cg-linea">
            <div className="border-b border-cg-linea py-3 pr-3">
              <dt className="eyebrow">Categoría</dt>
              <dd className="mt-1 text-sm text-cg-hueso">{product.category}</dd>
            </div>
            <div className="border-b border-l border-cg-linea py-3 pl-3">
              <dt className="eyebrow">Unidad</dt>
              <dd className="mt-1 text-sm uppercase text-cg-hueso">{unitLabel}</dd>
            </div>
            <div className="py-3 pr-3">
              <dt className="eyebrow">Zona</dt>
              <dd className="mt-1 text-sm text-cg-hueso">{zone?.label ?? ''}</dd>
            </div>
            <div className="py-3 pl-3">
              <dt className="eyebrow">En pedido</dt>
              <dd className="mt-1 font-mono text-sm text-cg-hueso">{currentQuantity}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button type="button" onClick={handleAdd} className="btn btn-primary w-full sm:w-auto">
              + Agregar al pedido
            </button>
            <a
              href={LINKS.ordersApp}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline w-full sm:w-auto"
            >
              Pedir en línea
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline w-full sm:w-auto"
            >
              Cotizar por WhatsApp
            </a>
          </div>

          <p aria-live="polite" className="min-h-5 font-mono text-xs text-cg-acero">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  )
}
