import { motion, useReducedMotion } from 'framer-motion'
import type { KeyboardEvent } from 'react'
import { PRODUCTS } from '../../data/products'
import { ZONES } from '../../data/zones'
import type { ZoneId } from '../../data/zones'

export type CarcassDiagramProps = {
  active: ZoneId | 'todos'
  hovered: ZoneId | null
  onHover: (zone: ZoneId | null) => void
  onSelect: (zone: ZoneId) => void
}

type ZonePathProps = {
  zone: Exclude<ZoneId, 'visceras'>
  active: ZoneId | 'todos'
  hovered: ZoneId | null
  onHover: (zone: ZoneId | null) => void
  onSelect: (zone: ZoneId) => void
}

const ZONE_PATHS: Record<Exclude<ZoneId, 'visceras'>, string> = {
  cabeza:
    'M285 160 C270 150 265 145 258 140 L250 92 L215 153 C175 172 145 210 132 238 L98 246 C84 265 84 310 98 328 L145 340 C170 352 192 370 220 382 L238 275 Z',
  espaldilla:
    'M285 160 C325 150 365 145 410 145 L425 270 L405 408 L340 414 L275 408 L220 382 L238 275 Z',
  lomos:
    'M410 145 C490 132 590 132 675 150 L665 255 C580 250 500 255 425 270 Z',
  costillar:
    'M425 270 C500 255 580 250 665 255 L680 405 C600 435 490 438 405 408 Z',
  jamon:
    'M675 150 C745 160 800 195 825 250 C850 305 840 360 810 390 L790 414 L715 414 L680 405 L665 255 Z',
  'cueros-huesos':
    'M275 408 L340 414 L335 465 L340 505 L282 505 L285 460 Z M715 414 L790 414 L775 465 L785 505 L730 505 L725 465 Z M345 414 L385 410 L380 455 L384 490 L345 490 L343 455 Z M680 405 L710 412 L705 455 L710 490 L670 490 L675 450 Z',
  canales:
    'M285 160 C270 150 265 145 258 140 L250 92 L215 153 C175 172 145 210 132 238 L98 246 C84 265 84 310 98 328 L145 340 C170 352 192 370 220 382 L275 408 L285 460 L282 505 L340 505 L335 465 L340 414 L405 408 C490 438 600 435 680 405 L715 414 L725 465 L730 505 L785 505 L775 465 L790 414 L810 390 C840 360 850 305 825 250 C800 195 745 160 675 150 C590 132 490 132 410 145 C365 145 325 150 285 160 Z',
}

const ZONE_LABELS: Record<
  Exclude<ZoneId, 'visceras'>,
  { code: string; label: string }
> = {
  cabeza: { code: '02', label: 'CABEZA' },
  espaldilla: { code: '03', label: 'ESPALDILLA' },
  lomos: { code: '04', label: 'LOMOS' },
  costillar: { code: '05', label: 'COSTILLAR' },
  jamon: { code: '06', label: 'JAMÓN' },
  'cueros-huesos': { code: '07', label: 'CUEROS Y HUESOS' },
  canales: { code: '01', label: 'CANALES COMPLETAS' },
}

const ZONE_LABEL_POSITIONS: Record<
  Exclude<ZoneId, 'visceras'>,
  { x: number; y: number }
> = {
  cabeza: { x: 190, y: 305 },
  espaldilla: { x: 325, y: 290 },
  lomos: { x: 540, y: 225 },
  costillar: { x: 540, y: 395 },
  jamon: { x: 750, y: 290 },
  'cueros-huesos': { x: 235, y: 480 },
  canales: { x: 470, y: 60 },
}

const INTERACTIVE_ZONES: Exclude<ZoneId, 'visceras'>[] = [
  'cabeza',
  'espaldilla',
  'lomos',
  'costillar',
  'jamon',
  'cueros-huesos',
]

const INTERNAL_DETAILS = (
  <g
    aria-hidden="true"
    fill="none"
    stroke="#8A8F98"
    strokeLinecap="round"
    strokeLinejoin="round"
    pointerEvents="none"
  >
    <circle cx="160" cy="245" r="5" strokeWidth="1.2" />
    <path d="M112 272 C122 268 132 268 142 272" strokeWidth="1.2" />
    <path d="M108 288 C124 283 139 284 150 290" strokeWidth="1.2" />
    <path d="M830 265 C848 258 858 267 861 278" strokeWidth="1.2" />
    <path d="M410 168 C490 155 590 155 670 171" strokeWidth="1" />
    <path
      d="M430 168 L430 181 M470 164 L470 177 M510 161 L510 174 M550 160 L550 173 M590 161 L590 174 M630 165 L630 178"
      strokeWidth="0.9"
    />
    <path d="M445 292 C470 304 470 331 445 345" strokeWidth="1" />
    <path d="M480 282 C507 296 507 329 478 346" strokeWidth="1" />
    <path d="M520 274 C548 289 548 330 518 349" strokeWidth="1" />
    <path d="M560 273 C588 289 588 332 558 350" strokeWidth="1" />
    <path d="M600 275 C627 292 627 331 599 348" strokeWidth="1" />
    <path d="M640 282 C662 298 662 325 638 340" strokeWidth="1" />
    <path d="M300 205 C322 232 322 272 298 300" strokeWidth="1" />
    <path d="M705 190 C736 222 750 267 737 319" strokeWidth="1" />
  </g>
)

const PRODUCT_COUNTS = PRODUCTS.reduce<Record<ZoneId, number>>(
  (counts, product) => {
    counts[product.zone] += 1
    return counts
  },
  {
    canales: 0,
    cabeza: 0,
    espaldilla: 0,
    lomos: 0,
    costillar: 0,
    jamon: 0,
    'cueros-huesos': 0,
    visceras: 0,
  },
)

function getZoneState(
  zone: ZoneId,
  active: ZoneId | 'todos',
  hovered: ZoneId | null,
): { fill: string; stroke: string; strokeWidth: number } {
  const isActive = active === zone
  const isHovered = hovered === zone
  const isChannelContext = active === 'canales' && zone !== 'canales'

  if (isActive) {
    return {
      fill: 'rgba(158,43,37,.35)',
      stroke: '#B91C1C',
      strokeWidth: 2.5,
    }
  }

  if (isHovered) {
    return {
      fill: 'rgba(158,43,37,.15)',
      stroke: '#EFE8D8',
      strokeWidth: 1.5,
    }
  }

  if (isChannelContext) {
    return {
      fill: 'rgba(158,43,37,.12)',
      stroke: '#EFE8D8',
      strokeWidth: 1.35,
    }
  }

  return {
    fill: 'rgba(239,232,216,.03)',
    stroke: '#8A8F98',
    strokeWidth: 1.2,
  }
}

function ZonePath({
  zone,
  active,
  hovered,
  onHover,
  onSelect,
}: ZonePathProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const state = getZoneState(zone, active, hovered)
  const label = ZONE_LABELS[zone]

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(zone)
    }
  }

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-pressed={active === zone}
      aria-label={`${label.code} ${label.label}`}
      data-zone={zone}
      onClick={() => onSelect(zone)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(zone)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(zone)}
      onBlur={() => onHover(null)}
      className="cursor-pointer outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-hueso"
      initial={false}
      animate={{ fill: state.fill, stroke: state.stroke }}
      transition={{ duration: reducedMotion ? 0 : 0.16, ease: 'easeOut' }}
      style={{ pointerEvents: 'all' }}
    >
      <motion.path
        d={ZONE_PATHS[zone]}
        fill={state.fill}
        stroke={state.stroke}
        strokeWidth={state.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </motion.g>
  )
}

function VisceraZone({
  active,
  hovered,
  onHover,
  onSelect,
}: Omit<ZonePathProps, 'zone'>) {
  const reducedMotion = Boolean(useReducedMotion())
  const isActive = active === 'visceras'
  const isHovered = hovered === 'visceras'
  const state = isActive
    ? { fill: 'rgba(158,43,37,.35)', stroke: '#B91C1C', strokeWidth: 2.5 }
    : isHovered
      ? { fill: 'rgba(158,43,37,.15)', stroke: '#EFE8D8', strokeWidth: 1.5 }
      : { fill: 'rgba(239,232,216,.03)', stroke: '#8A8F98', strokeWidth: 1.2 }

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect('visceras')
    }
  }

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-pressed={active === 'visceras'}
      aria-label="08 VÍSCERAS"
      data-zone="visceras"
      onClick={() => onSelect('visceras')}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover('visceras')}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover('visceras')}
      onBlur={() => onHover(null)}
      className="cursor-pointer outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-hueso"
      initial={false}
      animate={{ fill: state.fill, stroke: state.stroke }}
      transition={{ duration: reducedMotion ? 0 : 0.16, ease: 'easeOut' }}
      style={{ pointerEvents: 'all' }}
    >
      <motion.rect
        x="440"
        y="455"
        width="200"
        height="85"
        rx="4"
        fill={state.fill}
        stroke={state.stroke}
        strokeWidth={state.strokeWidth}
        vectorEffect="non-scaling-stroke"
      />
      <text
        x="540"
        y="485"
        textAnchor="middle"
        fill="#EFE8D8"
        fontFamily="Barlow Condensed, sans-serif"
        fontSize="24"
        fontWeight="700"
        letterSpacing="2"
      >
        08 · VÍSCERAS
      </text>
      <text
        x="540"
        y="515"
        textAnchor="middle"
        fill="#EFE8D8"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="16"
        fontWeight="600"
        letterSpacing="1"
      >
        {PRODUCT_COUNTS.visceras} productos
      </text>
    </motion.g>
  )
}

function ChannelControl({
  active,
  hovered,
  onHover,
  onSelect,
}: Omit<ZonePathProps, 'zone'>) {
  const reducedMotion = Boolean(useReducedMotion())
  const isActive = active === 'canales'
  const isHovered = hovered === 'canales'
  const stroke = isActive
    ? '#B91C1C'
    : isHovered
      ? '#EFE8D8'
      : active === 'todos'
        ? '#8A8F98'
        : '#EFE8D8'

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect('canales')
    }
  }

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={`01 CANALES COMPLETAS ${PRODUCT_COUNTS.canales}`}
      data-zone="canales"
      onClick={() => onSelect('canales')}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover('canales')}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover('canales')}
      onBlur={() => onHover(null)}
      className="cursor-pointer outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-hueso"
      initial={false}
      animate={{ stroke }}
      transition={{ duration: reducedMotion ? 0 : 0.16, ease: 'easeOut' }}
    >
      <rect
        x="92"
        y="35"
        width="754"
        height="52"
        fill="transparent"
        stroke="none"
        pointerEvents="all"
      />
      <line
        x1="98"
        y1="60"
        x2="840"
        y2="60"
        stroke={stroke}
        strokeWidth={isActive ? 2 : 1}
        strokeDasharray="4 5"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="98"
        y1="52"
        x2="98"
        y2="68"
        stroke="#8A8F98"
        strokeWidth="1"
      />
      <line
        x1="840"
        y1="52"
        x2="840"
        y2="68"
        stroke="#8A8F98"
        strokeWidth="1"
      />
      <text
        x="470"
        y="47"
        textAnchor="middle"
        fill={stroke}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="18"
        fontWeight="600"
        letterSpacing="1.2"
      >
        01 · CANALES COMPLETAS · {PRODUCT_COUNTS.canales}
      </text>
    </motion.g>
  )
}

export function CarcassDiagram({
  active,
  hovered,
  onHover,
  onSelect,
}: CarcassDiagramProps) {
  const channelContext = active === 'canales'

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <svg
        viewBox="60 25 820 535"
        className="min-h-0 w-full flex-1"
        role="group"
        aria-labelledby="carcass-title carcass-description"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id="carcass-title">Mapa técnico de cortes de cerdo</title>
        <desc id="carcass-description">
          Diagrama interactivo de canales, cabeza, espaldilla, lomos, costillar, jamón,
          cueros y huesos, y vísceras.
        </desc>

        <g
          aria-hidden="true"
          pointerEvents="none"
        >
          <path
            d={ZONE_PATHS.canales}
            fill="none"
            stroke={channelContext ? '#EFE8D8' : 'rgba(239,232,216,.35)'}
            strokeWidth={channelContext ? 2.5 : 1.5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>

        <ChannelControl
          active={active}
          hovered={hovered}
          onHover={onHover}
          onSelect={onSelect}
        />

        {INTERACTIVE_ZONES.map((zone) => (
          <ZonePath
            key={zone}
            zone={zone}
            active={active}
            hovered={hovered}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}

        {INTERNAL_DETAILS}

        <g aria-hidden="true" pointerEvents="none">
          {INTERACTIVE_ZONES.map((zone) => {
            const position = ZONE_LABEL_POSITIONS[zone]
            const label = ZONE_LABELS[zone]

            return (
              <g key={zone}>
                <text
                  x={position.x}
                  y={position.y}
                  textAnchor="middle"
                  fill="#EFE8D8"
                  fontFamily="Barlow Condensed, sans-serif"
                  fontSize={zone === 'cueros-huesos' ? 28 : 34}
                  fontWeight="700"
                  letterSpacing="2"
                >
                  {label.code}
                </text>
              </g>
            )
          })}
        </g>

        <VisceraZone
          active={active}
          hovered={hovered}
          onHover={onHover}
          onSelect={onSelect}
        />
      </svg>

      <div
        aria-hidden="true"
        className="hidden border-t border-cg-linea bg-cg-superficie/70 lg:grid lg:grid-cols-2 lg:gap-y-0 xl:grid-cols-4"
      >
        {ZONES.map((zone) => {
          const isActive = active === zone.id
          const isHovered = hovered === zone.id
          const isHighlighted = isActive || isHovered

          return (
            <div
              key={zone.id}
              className={`min-w-0 border-b border-r border-cg-linea px-3 py-1.5 transition-colors duration-150 ${
                isHighlighted ? 'bg-cg-rojo/15' : 'bg-transparent'
              }`}
            >
              <span
                className={`flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.02em] ${
                  isHighlighted ? 'text-cg-hueso' : 'text-cg-acero'
                }`}
              >
                <span className="min-w-0">
                  {zone.code} · {zone.label.toUpperCase()}
                </span>
                <span className="shrink-0 tabular-nums">{PRODUCT_COUNTS[zone.id]}</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ZoneSilhouette({
  zone,
  className = '',
}: {
  zone: ZoneId
  className?: string
}) {
  const reducedMotion = Boolean(useReducedMotion())
  const highlightAll = zone === 'canales'

  return (
    <svg
      viewBox="60 70 810 460"
      className={`h-full w-full ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="transparent" stroke="#8A8F98" strokeWidth="1" strokeLinejoin="round">
        {INTERACTIVE_ZONES.map((pathZone) => {
          const isHighlighted = highlightAll || zone === pathZone

          return (
            <motion.path
              key={pathZone}
              d={ZONE_PATHS[pathZone]}
              fill={isHighlighted ? 'rgba(158,43,37,.22)' : 'transparent'}
              stroke={isHighlighted ? '#B91C1C' : '#8A8F98'}
              strokeWidth={isHighlighted ? 2 : 1}
              vectorEffect="non-scaling-stroke"
              initial={false}
              animate={{
                fill: isHighlighted ? 'rgba(158,43,37,.22)' : 'transparent',
                stroke: isHighlighted ? '#B91C1C' : '#8A8F98',
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.16,
                ease: 'easeOut',
              }}
            />
          )
        })}
      </g>

      {zone === 'visceras' ? (
        <motion.ellipse
          cx="540"
          cy="365"
          rx="100"
          ry="38"
          fill="rgba(158,43,37,.22)"
          stroke="#B91C1C"
          strokeWidth="2"
          initial={false}
          animate={{ opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.16 }}
        />
      ) : null}
    </svg>
  )
}
