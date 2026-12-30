import { useMemo } from 'react'

import type { Product } from '../../data/products'
import { ZONES } from '../../data/zones'
import type { OrderItem } from '../../features/order/useOrder'

const getItemQuantity = (items: OrderItem[], productId: string): number =>
  items
    .filter((item) => item.productId === productId)
    .reduce((total, item) => total + item.quantity, 0)

export function ProductMatrix(props: {
  products: Product[]
  items: OrderItem[]
  grouped: boolean
  onSelect: (product: Product) => void
  selectedId?: string
  onReset?: () => void
  desktop?: boolean
}) {
  const groupedProducts = useMemo(() => {
    return ZONES.map((zone) => ({
      zone,
      products: props.products.filter((product) => product.zone === zone.id),
    })).filter((group) => group.products.length > 0)
  }, [props.products])

  const hasProducts = props.products.length > 0

  if (!hasProducts) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 border border-cg-linea bg-cg-superficie px-5 py-10 text-center">
        <p className="eyebrow">Sin coincidencias</p>
        <p className="max-w-xs font-display text-2xl uppercase leading-none text-cg-hueso">
          No encontramos ese corte
        </p>
        <p className="max-w-xs text-sm leading-relaxed text-cg-acero">
          Prueba con otro nombre o consulta todas las zones del catálogo.
        </p>
        {props.onReset !== undefined && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={props.onReset}
          >
            Limpiar búsqueda
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      className={`flex min-h-0 min-w-0 flex-col bg-cg-superficie ${
        props.desktop === true ? 'h-full' : ''
      }`}
    >
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div>
          {groupedProducts.map(({ zone, products }) => (
            <section key={zone.id} aria-labelledby={`matrix-zone-${zone.id}`}>
              <div className="sticky top-0 z-[1] flex items-center justify-between border-y border-cg-linea bg-cg-superficie-2 px-3 py-2">
                <h3
                  id={`matrix-zone-${zone.id}`}
                  className="min-w-0 truncate font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cg-hueso"
                >
                  {zone.code} / {zone.label}
                </h3>
                <span className="shrink-0 font-mono text-[0.65rem] text-cg-acero">
                  {products.length}
                </span>
              </div>
              <div
                className={
                  props.desktop === true
                    ? 'grid grid-cols-2'
                    : 'grid grid-cols-1 sm:grid-cols-2'
                }
              >
                {products.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    quantity={getItemQuantity(props.items, product.id)}
                    selected={props.selectedId === product.id}
                    onSelect={props.onSelect}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProductRow(props: {
  product: Product
  quantity: number
  selected: boolean
  onSelect: (product: Product) => void
}) {
  const { product, quantity, selected, onSelect } = props
  const unitLabel = product.defaultUnit === 'KG' ? 'kg' : 'pza'

  return (
    <button
      type="button"
      data-product={product.name}
      onClick={() => onSelect(product)}
      className={`group flex min-h-[38px] w-full min-w-0 items-center gap-2 border-b border-cg-linea px-3 py-2 text-left transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cg-hueso focus-visible:ring-offset-2 focus-visible:ring-offset-cg-superficie ${
        selected
          ? 'bg-cg-rojo'
          : 'bg-transparent hover:bg-cg-superficie-2 focus-visible:bg-cg-superficie-2'
      }`}
      aria-label={`${product.name}, ${unitLabel}${quantity > 0 ? `, ${quantity} en el pedido` : ''}`}
    >
      {product.imageUrl !== undefined ? (
        <img
          src={product.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="photo h-7 w-7 shrink-0 border border-cg-linea object-cover"
        />
      ) : null}

      <span className="min-w-0 flex-1 whitespace-normal break-words font-sans text-[0.69rem] leading-tight text-cg-hueso lg:text-[0.72rem]">
        {product.name}
      </span>

      <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-cg-acero">
        {unitLabel}
      </span>

      {quantity > 0 && (
        <span
          className={`flex h-5 min-w-5 shrink-0 items-center justify-center px-1 font-mono text-[0.65rem] ${
            selected ? 'bg-cg-hueso text-cg-tinta' : 'bg-cg-rojo text-cg-hueso'
          }`}
          aria-label={`${quantity} agregados`}
        >
          {quantity}
        </span>
      )}
    </button>
  )
}
