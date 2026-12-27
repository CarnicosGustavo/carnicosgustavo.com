export type ZoneId =
  | 'canales'
  | 'cabeza'
  | 'espaldilla'
  | 'lomos'
  | 'costillar'
  | 'jamon'
  | 'cueros-huesos'
  | 'visceras'

export type Zone = {
  id: ZoneId
  code: string
  label: string
  order: number
}

export const ZONES: Zone[] = [
  { id: 'canales', code: '01', label: 'Canales completas', order: 1 },
  { id: 'cabeza', code: '02', label: 'Cabeza y Orejas', order: 2 },
  { id: 'espaldilla', code: '03', label: 'Espaldilla / Pulpas', order: 3 },
  { id: 'lomos', code: '04', label: 'Lomos y Espinazo', order: 4 },
  { id: 'costillar', code: '05', label: 'Costillar y Barriga', order: 5 },
  { id: 'jamon', code: '06', label: 'Jamón / Pierna', order: 6 },
  { id: 'cueros-huesos', code: '07', label: 'Cueros y Huesos', order: 7 },
  { id: 'visceras', code: '08', label: 'Vísceras / Otros', order: 8 },
]

export const ZONE_BY_ID: Record<ZoneId, Zone> = ZONES.reduce(
  (acc, zone) => {
    acc[zone.id] = zone
    return acc
  },
  {} as Record<ZoneId, Zone>,
)

export function getZoneLabel(zoneId: ZoneId): string {
  return ZONE_BY_ID[zoneId].label
}
