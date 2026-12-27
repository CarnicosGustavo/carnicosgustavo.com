import { useEffect, useMemo, useState } from 'react'

import { BUSINESS, CONTACT } from '../../config'
import type { OrderItem } from './useOrder'
import { buildWhatsAppMessage, buildWhatsAppUrl } from './whatsapp'

// La landing es un sitio estático en el VPS: los pedidos los guarda la API de
// la app de pedidos (mismo trigger hacia el dashboard).
const ORDERS_API_URL =
  (import.meta.env.VITE_ORDERS_API_URL as string | undefined)?.trim() ||
  'https://pedidos.carnicosgustavo.com/api/orders'

function canSendWhatsApp(phoneE164: string) {
  const digits = phoneE164.replace(/[^\d]/g, '')
  return digits.length >= 11
}

type SaveState = 'idle' | 'saving' | 'success' | 'error'

export function OrderPanel(props: {
  open: boolean
  items: OrderItem[]
  onClose: () => void
  onIncrement: (productId: string) => void
  onDecrement: (productId: string) => void
  onSetUnit: (productId: string, unit: 'piezas' | 'kg') => void
  onSetQuantity: (productId: string, qty: number) => void
  onRemove: (productId: string) => void
  onClear: () => void
}) {
  const { open, items, onClose, onIncrement, onDecrement, onSetUnit, onSetQuantity, onRemove, onClear } = props
  const [businessName, setBusinessName] = useState('')
  const [contactName, setContactName] = useState('')
  const [phone, setPhone] = useState(() => {
    if (typeof window === 'undefined') return ''
    try {
      const params = new URLSearchParams(window.location.search)
      const urlPhone = (params.get('tel') ?? params.get('phone') ?? '').replace(/[^\d]/g, '')
      return urlPhone.length >= 7 ? urlPhone : ''
    } catch {
      return ''
    }
  })

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)

  const totalUnits = useMemo(() => items.reduce((acc, x) => acc + x.quantity, 0), [items])
  const hasWhatsApp = canSendWhatsApp(CONTACT.whatsappPhoneE164)
  const isSavingOrLoading = saveState === 'saving'

  if (!open) return null

  const missing = []
  if (!businessName.trim()) missing.push('Negocio')
  if (!contactName.trim()) missing.push('Contacto')
  if (!phone.trim()) missing.push('Teléfono')

  const formValid = missing.length === 0

  async function saveOrder() {
    if (!formValid || items.length === 0) return

    setSaveState('saving')
    setSaveError(null)
    setOrderId(null)

    try {
      const resp = await fetch(ORDERS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName,
          contactName,
          phone,
          deliveryAddress,
          notes,
          locationLabel: BUSINESS.locationLabel,
          items,
        }),
      })

      if (!resp.ok) {
        let detail = ''
        try {
          const data = (await resp.json()) as { error?: unknown }
          detail = typeof data?.error === 'string' ? data.error : ''
        } catch {
          detail = ''
        }
        throw new Error(detail || `HTTP ${resp.status}`)
      }

      const data = (await resp.json()) as { ok?: boolean; id?: string }
      if (data.id) {
        setSaveState('success')
        setOrderId(data.id)
      } else {
        throw new Error('No se recibió ID del pedido')
      }
    } catch (e) {
      setSaveState('error')
      setSaveError(e instanceof Error ? e.message : 'No se pudo guardar el pedido')
    }
  }

  function shareWhatsApp() {
    const message = buildWhatsAppMessage({
      checkout: { businessName, contactName, phone, deliveryAddress, notes },
      items,
      locationLabel: BUSINESS.locationLabel,
    })

    const url = buildWhatsAppUrl({ phoneE164: CONTACT.whatsappPhoneE164, message })
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function resetForm() {
    setBusinessName('')
    setContactName('')
    setPhone('')
    setDeliveryAddress('')
    setNotes('')
    setSaveState('idle')
    setSaveError(null)
    setOrderId(null)
    onClear()
  }

  return (
    <div className="fixed inset-0 z-[70]">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tu pedido"
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[94svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[2px] border border-cg-linea bg-cg-superficie shadow-2xl shadow-black/60 lg:inset-0 lg:my-auto lg:max-h-[90svh] lg:rounded-[2px]"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-cg-linea bg-cg-superficie px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="eyebrow">Panel de pedido</div>
            <h2 className="mt-1 font-display text-2xl font-semibold uppercase leading-none tracking-wide text-cg-hueso">
              Tu pedido
            </h2>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-cg-acero">
              {items.length} productos · {totalUnits} unidades
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline shrink-0 !min-h-10 !px-3 !py-2 !text-xs"
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:overflow-hidden">
          <section
            className="min-h-0 border-b border-cg-linea p-4 sm:p-5 lg:overflow-y-auto lg:border-b-0 lg:border-r"
            aria-label="Productos del pedido"
          >
            {items.length === 0 ? (
              <div className="border border-dashed border-cg-linea bg-cg-carbon p-5 text-sm leading-relaxed text-cg-acero">
                Aún no agregas productos. Ve al catálogo y arma tu pedido.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <article
                    key={item.productId}
                    className="border border-cg-linea bg-cg-carbon p-3 transition-colors hover:border-cg-acero/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold uppercase leading-tight tracking-wide text-cg-hueso">
                          {item.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        className="shrink-0 border border-cg-linea px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-cg-acero transition-colors hover:border-cg-hueso/40 hover:text-cg-hueso"
                        onClick={() => onRemove(item.productId)}
                      >
                        Quitar
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="inline-flex h-9 w-9 items-center justify-center border border-cg-linea bg-cg-superficie-2 font-mono text-lg text-cg-hueso transition-colors hover:border-cg-hueso/40"
                        onClick={() => onDecrement(item.productId)}
                        aria-label={`Disminuir cantidad de ${item.name}`}
                      >
                        −
                      </button>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={String(item.quantity)}
                        onChange={(e) => {
                          let raw = e.target.value.replace(/[^\d.]/g, '')
                          const d = raw.indexOf('.')
                          if (d !== -1) raw = raw.slice(0, d + 1) + raw.slice(d + 1).replace(/\./g, '')
                          const v = parseFloat(raw)
                          if (Number.isFinite(v) && v > 0) onSetQuantity(item.productId, v)
                        }}
                        onFocus={(e) => e.currentTarget.select()}
                        className="h-9 w-16 border border-cg-linea bg-cg-carbon text-center font-mono text-sm font-medium text-cg-hueso outline-none transition-colors focus:border-cg-hueso/50"
                        aria-label={`Cantidad de ${item.name}`}
                      />

                      <button
                        type="button"
                        className="inline-flex h-9 w-9 items-center justify-center border border-cg-linea bg-cg-superficie-2 font-mono text-lg text-cg-hueso transition-colors hover:border-cg-hueso/40"
                        onClick={() => onIncrement(item.productId)}
                        aria-label={`Aumentar cantidad de ${item.name}`}
                      >
                        +
                      </button>

                      <div className="ml-auto inline-flex overflow-hidden border border-cg-linea" aria-label={`Unidad de ${item.name}`}>
                        <button
                          type="button"
                          onClick={() => onSetUnit(item.productId, 'piezas')}
                          className={[
                            'min-h-9 px-3 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors',
                            item.unit === 'piezas'
                              ? 'bg-cg-rojo text-cg-hueso hover:bg-cg-rojo-vivo'
                              : 'bg-cg-carbon text-cg-acero hover:bg-cg-superficie-2 hover:text-cg-hueso',
                          ].join(' ')}
                          aria-pressed={item.unit === 'piezas'}
                        >
                          Piezas
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetUnit(item.productId, 'kg')}
                          className={[
                            'min-h-9 px-3 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors',
                            item.unit === 'kg'
                              ? 'bg-cg-rojo text-cg-hueso hover:bg-cg-rojo-vivo'
                              : 'bg-cg-carbon text-cg-acero hover:bg-cg-superficie-2 hover:text-cg-hueso',
                          ].join(' ')}
                          aria-pressed={item.unit === 'kg'}
                        >
                          Kg
                        </button>
                      </div>
                    </div>
                  </article>
                ))}

                <button
                  type="button"
                  className="btn btn-outline w-full !min-h-10 !py-2 !text-xs"
                  onClick={onClear}
                >
                  Vaciar pedido
                </button>
              </div>
            )}
          </section>

          <section
            className="min-h-0 p-4 sm:p-5 lg:overflow-y-auto"
            aria-label="Datos para la cotización"
          >
            <div className="eyebrow">Cotización</div>
            <h3 className="mt-2 font-display text-xl font-semibold uppercase leading-tight tracking-wide text-cg-hueso">
              Datos para la cotización
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-cg-acero">
              Esto arma el mensaje que se enviará por WhatsApp.
            </p>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="order-business-name"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-cg-acero"
                >
                  Nombre del negocio
                </label>
                <input
                  id="order-business-name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="mt-1.5 min-h-11 w-full border border-cg-linea bg-cg-carbon px-3 py-2 text-sm text-cg-hueso outline-none transition-colors placeholder:text-cg-acero focus:border-cg-hueso/50"
                  placeholder="Ej. Taquería Los Amigos"
                />
              </div>

              <div>
                <label
                  htmlFor="order-contact-name"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-cg-acero"
                >
                  Nombre de contacto
                </label>
                <input
                  id="order-contact-name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="mt-1.5 min-h-11 w-full border border-cg-linea bg-cg-carbon px-3 py-2 text-sm text-cg-hueso outline-none transition-colors placeholder:text-cg-acero focus:border-cg-hueso/50"
                  placeholder="Ej. Juan Pérez"
                />
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-cg-acero"
                >
                  Teléfono
                </label>
                <input
                  id="order-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 min-h-11 w-full border border-cg-linea bg-cg-carbon px-3 py-2 text-sm text-cg-hueso outline-none transition-colors placeholder:text-cg-acero focus:border-cg-hueso/50"
                  placeholder="Ej. 55 1234 5678"
                  inputMode="tel"
                />
              </div>

              <div>
                <label
                  htmlFor="order-delivery-address"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-cg-acero"
                >
                  Dirección de entrega (opcional)
                </label>
                <input
                  id="order-delivery-address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="mt-1.5 min-h-11 w-full border border-cg-linea bg-cg-carbon px-3 py-2 text-sm text-cg-hueso outline-none transition-colors placeholder:text-cg-acero focus:border-cg-hueso/50"
                  placeholder="Colonia, calle y número"
                />
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-cg-acero"
                >
                  Notas (opcional)
                </label>
                <textarea
                  id="order-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 min-h-24 w-full resize-y border border-cg-linea bg-cg-carbon px-3 py-2 text-sm leading-relaxed text-cg-hueso outline-none transition-colors placeholder:text-cg-acero focus:border-cg-hueso/50"
                  placeholder="Preferencias de corte, empaque, horarios, etc."
                />
              </div>

              {saveState === 'success' && orderId && (
                <div
                  role="status"
                  className="border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm text-emerald-200"
                >
                  ✓ Pedido guardado exitosamente (ID: {orderId})
                </div>
              )}

              {saveState === 'error' && saveError && (
                <div
                  role="alert"
                  className="border border-cg-rojo-vivo/60 bg-cg-rojo/10 p-3 text-sm leading-relaxed text-cg-hueso"
                >
                  ✗ Error: {saveError}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={!formValid || items.length === 0 || isSavingOrLoading}
                  onClick={saveOrder}
                  className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saveState === 'saving' ? 'Guardando…' : 'Guardar pedido'}
                </button>

                {saveState === 'success' && hasWhatsApp && (
                  <button
                    type="button"
                    onClick={shareWhatsApp}
                    className="btn btn-outline w-full"
                  >
                    Compartir por WhatsApp (opcional)
                  </button>
                )}

                {saveState === 'success' && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn btn-outline w-full"
                  >
                    Nuevo pedido
                  </button>
                )}
              </div>

              {!formValid && (
                <p className="font-mono text-[11px] leading-relaxed text-cg-acero">
                  Completa: {missing.join(', ')}.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
