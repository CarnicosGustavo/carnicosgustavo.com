import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { PRODUCTS } from '../../data/products'
import type { Product } from '../../data/products'
import { ZONES, type ZoneId } from '../../data/zones'
import type { OrderItem } from '../../features/order/useOrder'
import { CarcassDiagram } from './CarcassDiagram'
import { ProductMatrix } from './ProductMatrix'
import { ProductViewer } from './ProductViewer'

const ALL_ZONES = 'todos' as const
type ActiveZone = ZoneId | typeof ALL_ZONES

const normalizeText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const getZoneLabel = (zoneId: ZoneId): string =>
  ZONES.find((zone) => zone.id === zoneId)?.label ?? ''

const getZoneCount = (zoneId: ZoneId): number =>
  PRODUCTS.filter((product) => product.zone === zoneId).length

export function CutMapSection(props: {
  items: OrderItem[]
  onAdd: (product: Product) => void
}) {
  const [activeZone, setActiveZone] = useState<ActiveZone>(ALL_ZONES)
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null)
  const [query, setQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  )
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const chipsContainerRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const updateViewport = (): void => setIsDesktop(mediaQuery.matches)

    mediaQuery.addEventListener('change', updateViewport)

    return () => mediaQuery.removeEventListener('change', updateViewport)
  }, [])

  useEffect(() => {
    if (selectedProduct === null) return

    const previousFocus = previousFocusRef.current
    const viewer = document.querySelector<HTMLElement>(
      '[data-product-viewer="true"]',
    )

    viewer?.focus()

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setSelectedProduct(null)
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [selectedProduct])

  useEffect(() => {
    if (selectedProduct === null || isDesktop) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [selectedProduct, isDesktop])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeText(query)

    return PRODUCTS.filter((product) => {
      const matchesZone = activeZone === ALL_ZONES || product.zone === activeZone
      const matchesQuery =
        normalizedQuery.length === 0 ||
        normalizeText(product.name).includes(normalizedQuery)

      return matchesZone && matchesQuery
    })
  }, [activeZone, query])

  const handleSearchChange = useCallback((value: string): void => {
    setQuery(value)
    if (value.length > 0) setActiveZone(ALL_ZONES)
  }, [])

  const handleSelectProduct = useCallback((product: Product): void => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSelectedProduct(product)
  }, [])

  const handleCloseViewer = useCallback((): void => {
    setSelectedProduct(null)
  }, [])

  const handleZoneSelect = useCallback((zoneId: ZoneId): void => {
    setActiveZone(zoneId)
    setSelectedProduct(null)
  }, [])

  const handleReset = useCallback((): void => {
    setQuery('')
    setActiveZone(ALL_ZONES)
  }, [])

  // Desplaza el chip activo dentro del contenedor horizontal móvil
  // sin provocar scroll vertical de la página.
  useEffect(() => {
    if (isDesktop) return
    const container = chipsContainerRef.current
    if (container === null) return

    const chip = container.querySelector<HTMLElement>(
      `[data-zone-chip="${activeZone}"]`,
    )
    if (chip === null) return

    const containerRect = container.getBoundingClientRect()
    const chipRect = chip.getBoundingClientRect()

    if (chipRect.left < containerRect.left) {
      container.scrollLeft -= containerRect.left - chipRect.left
    } else if (chipRect.right > containerRect.right) {
      container.scrollLeft += chipRect.right - containerRect.right
    }
  }, [activeZone, isDesktop])

  const activeZoneLabel =
    activeZone === ALL_ZONES ? 'Todas las zonas' : getZoneLabel(activeZone)
  const activeZoneCount =
    activeZone === ALL_ZONES ? PRODUCTS.length : getZoneCount(activeZone)

  const matrixKey = `${activeZone}::${query}`

  const renderSearch = (): React.ReactNode => (
    <label className="block">
      <span className="sr-only">Buscar productos</span>
      <input
        type="search"
        value={query}
        onChange={(event) => handleSearchChange(event.target.value)}
        placeholder="Buscar por nombre"
        className="h-11 w-full border border-cg-linea bg-cg-superficie px-3 font-mono text-sm text-cg-hueso outline-none placeholder:text-cg-acero focus-visible:border-cg-hueso"
      />
    </label>
  )

  const renderZoneChips = (): React.ReactNode => (
    <>
      {/* Móvil / tablet: fila horizontal desplazable */}
      <div
        ref={chipsContainerRef}
        className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden"
      >
        <div className="flex w-max min-w-full gap-2">
          <button
            type="button"
            data-zone-chip="todos"
            aria-pressed={activeZone === ALL_ZONES}
            onClick={() => setActiveZone(ALL_ZONES)}
            onMouseEnter={() => setHoveredZone(null)}
            className={`min-h-[40px] shrink-0 border px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.1em] transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cg-hueso focus-visible:ring-offset-2 focus-visible:ring-offset-cg-carbon ${
              activeZone === ALL_ZONES
                ? 'border-cg-hueso bg-cg-hueso text-cg-tinta'
                : 'border-cg-linea text-cg-acero hover:border-cg-acero hover:text-cg-hueso'
            }`}
          >
            Todos ({PRODUCTS.length})
          </button>
          {ZONES.map((zone) => (
            <button
              key={zone.id}
              type="button"
              data-zone-chip={zone.id}
              aria-pressed={activeZone === zone.id}
              onClick={() => handleZoneSelect(zone.id)}
              onMouseEnter={() => setHoveredZone(zone.id)}
              onMouseLeave={() => setHoveredZone(null)}
              className={`min-h-[40px] shrink-0 border px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.1em] transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cg-hueso focus-visible:ring-offset-2 focus-visible:ring-offset-cg-carbon ${
                activeZone === zone.id
                  ? 'border-cg-hueso bg-cg-hueso text-cg-tinta'
                  : 'border-cg-linea text-cg-acero hover:border-cg-acero hover:text-cg-hueso'
              }`}
            >
              {zone.label} ({getZoneCount(zone.id)})
            </button>
          ))}
        </div>
      </div>

      {/* Desktop: todos los chips, envueltos y compactos */}
      <div className="hidden flex-wrap gap-1.5 lg:flex">
        <button
          type="button"
          data-zone-chip="todos"
          aria-pressed={activeZone === ALL_ZONES}
          onClick={() => setActiveZone(ALL_ZONES)}
          onMouseEnter={() => setHoveredZone(null)}
          className={`min-h-[28px] shrink-0 border px-2 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.04em] transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cg-hueso focus-visible:ring-offset-2 focus-visible:ring-offset-cg-superficie ${
            activeZone === ALL_ZONES
              ? 'border-cg-hueso bg-cg-hueso text-cg-tinta'
              : hoveredZone === null
                ? 'border-cg-linea text-cg-acero hover:border-cg-acero hover:text-cg-hueso'
                : 'border-cg-linea text-cg-acero'
          }`}
        >
          Todos ({PRODUCTS.length})
        </button>
        {ZONES.map((zone) => {
          const isHovered = hoveredZone === zone.id

          return (
            <button
              key={zone.id}
              type="button"
              data-zone-chip={zone.id}
              aria-pressed={activeZone === zone.id}
              onClick={() => handleZoneSelect(zone.id)}
              onMouseEnter={() => setHoveredZone(zone.id)}
              onMouseLeave={() => setHoveredZone(null)}
              className={`min-h-[28px] shrink-0 border px-2 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.04em] transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cg-hueso focus-visible:ring-offset-2 focus-visible:ring-offset-cg-superficie ${
                activeZone === zone.id
                  ? 'border-cg-hueso bg-cg-hueso text-cg-tinta'
                  : isHovered
                    ? 'border-cg-hueso text-cg-hueso'
                    : 'border-cg-linea text-cg-acero hover:border-cg-acero hover:text-cg-hueso'
              }`}
            >
              {zone.label} ({getZoneCount(zone.id)})
            </button>
          )
        })}
      </div>
    </>
  )

  const renderPanel = (): React.ReactNode => (
    <div className="flex min-h-0 min-w-0 flex-col border border-cg-linea bg-cg-superficie lg:h-full">
      <div className="shrink-0 border-b border-cg-linea px-4 py-4">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow mb-1">Mapa de despiece</p>
            <h3 className="font-display text-2xl font-semibold uppercase tracking-[0.03em]">
              Catálogo activo
            </h3>
          </div>
          <span className="shrink-0 font-mono text-xs uppercase tracking-[0.1em] text-cg-acero">
            {PRODUCTS.length} productos
          </span>
        </div>
        <div className="mt-3">{renderSearch()}</div>
        <div className="mt-3">{renderZoneChips()}</div>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <ProductMatrix
          key={matrixKey}
          desktop
          products={filteredProducts}
          items={props.items}
          grouped
          onSelect={handleSelectProduct}
          selectedId={selectedProduct?.id}
          onReset={handleReset}
        />
      </div>
    </div>
  )

  return (
    <section
      id="despiece"
      className="scroll-mt-[60px] bg-cg-carbon text-cg-hueso lg:scroll-mt-[64px]"
      aria-labelledby="despiece-title"
    >
      <div className="mx-auto flex min-h-0 flex-col px-4 py-4 sm:px-6 lg:h-[calc(100svh-64px)] lg:min-h-[600px] lg:px-8 lg:py-5">
        <div className="mb-3 flex min-w-0 flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow mb-1">Centro de distribución</p>
            <h2
              id="despiece-title"
              className="font-display text-3xl font-semibold uppercase tracking-[0.04em] text-cg-hueso sm:text-4xl lg:text-[2.5rem]"
            >
              Mapa técnico de despiece
            </h2>
          </div>
          <p className="hidden font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cg-acero sm:block sm:text-right sm:text-xs">
            Cárnicos Gustavo / Naucalpan, Estado de México
          </p>
        </div>

        {isDesktop ? (
          <div className="grid min-h-0 flex-1 grid-cols-[3fr_2fr] gap-3">
            <div className="blueprint relative flex min-h-0 min-w-0 flex-col overflow-hidden border border-cg-linea bg-cg-superficie">
              <div className="relative min-h-0 flex-1">
                <CarcassDiagram
                  active={activeZone}
                  hovered={hoveredZone}
                  onHover={setHoveredZone}
                  onSelect={handleZoneSelect}
                />
              </div>
              <div className="flex shrink-0 items-center justify-between border-t border-cg-linea px-4 py-2 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cg-acero">
                <span>
                  Zona activa:{' '}
                  <strong className="font-medium text-cg-hueso">{activeZoneLabel}</strong>
                </span>
                <span>{activeZoneCount} productos</span>
              </div>
            </div>

            <div className="relative min-h-0 min-w-0">
              <div
                className="h-full min-h-0 min-w-0"
                inert={selectedProduct !== null ? true : undefined}
              >
                {renderPanel()}
              </div>
              <AnimatePresence initial={false}>
                {selectedProduct !== null && (
                  <motion.div
                    key="desktop-viewer"
                    className="absolute inset-0 z-10 bg-cg-superficie"
                    initial={reducedMotion ? false : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, x: 18 }}
                    transition={{ duration: reducedMotion ? 0 : 0.2 }}
                  >
                    <ProductViewer
                      product={selectedProduct}
                      items={props.items}
                      onAdd={props.onAdd}
                      onClose={handleCloseViewer}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="min-w-0">
            <div className="sticky top-[61px] z-20 -mx-4 border-y border-cg-linea bg-cg-carbon px-4 sm:-mx-6 sm:px-6">
              <div className="relative h-[32svh] min-h-[260px] max-h-[390px] overflow-hidden bg-cg-carbon md:h-[35svh]">
                <CarcassDiagram
                  active={activeZone}
                  hovered={hoveredZone}
                  onHover={setHoveredZone}
                  onSelect={handleZoneSelect}
                />
              </div>
            </div>

            <div className="mt-4 min-w-0">
              <div className="flex flex-col gap-3 border-b border-cg-linea pb-4">
                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="eyebrow mb-1">Catálogo activo</p>
                    <h3 className="font-display text-2xl font-semibold uppercase tracking-[0.03em]">
                      Mapa de despiece
                    </h3>
                  </div>
                  <span className="shrink-0 font-mono text-xs uppercase tracking-[0.1em] text-cg-acero">
                    {PRODUCTS.length} productos
                  </span>
                </div>
                {renderSearch()}
                {renderZoneChips()}
              </div>

              <div className="min-w-0 pt-4">
                <ProductMatrix
                  key={matrixKey}
                  products={filteredProducts}
                  items={props.items}
                  grouped
                  onSelect={handleSelectProduct}
                  selectedId={selectedProduct?.id}
                  onReset={handleReset}
                />
              </div>
            </div>
          </div>
        )}

        {!isDesktop && selectedProduct !== null
          ? createPortal(
              <AnimatePresence>
                <motion.div
                  key="mobile-viewer"
                  className="fixed inset-0 z-[60] flex items-end bg-black/70"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  onClick={(event) => {
                    if (event.target === event.currentTarget) handleCloseViewer()
                  }}
                >
                  <motion.div
                    className="relative max-h-[90svh] w-full overflow-y-auto border-t border-cg-linea bg-cg-superficie"
                    initial={reducedMotion ? false : { y: '100%' }}
                    animate={{ y: 0 }}
                    exit={reducedMotion ? undefined : { y: '100%' }}
                    transition={{ duration: reducedMotion ? 0 : 0.24 }}
                  >
                    <ProductViewer
                      product={selectedProduct}
                      items={props.items}
                      onAdd={props.onAdd}
                      onClose={handleCloseViewer}
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>,
              document.body,
            )
          : null}
      </div>
    </section>
  )
}
