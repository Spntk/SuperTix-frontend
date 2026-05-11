'use client'

import type { ApiEventLayout, ApiVenueLayout, ApiZoneLayout } from '@/lib/types'
import { ZONE_TYPE_COLORS } from '@/lib/types'
import { cn } from '@/lib/utils'

interface VenueMapProps {
  layout: ApiEventLayout
  selectedZoneId: number | null
  onSelectZone: (zoneId: number) => void
}

/**
 * Pure data-driven venue map.
 *
 * Every visual aspect of a zone — position, size, rotation, z-index, shape,
 * polygon points, fill / border colors, label offset — is read from the
 * backend's ZoneLayout and rendered as-is. Nothing about any specific zone
 * is hardcoded in this component, which means a future drag-and-drop layout
 * editor can fully control what users see by only writing fields.
 *
 * Behavior when a zone has no layout coordinates: it is omitted from the SVG
 * canvas and an "Unplaced zone — admin must position it on the map" pill is
 * shown in the chip row, so the omission is visible (not silently swallowed).
 */
export function VenueMap({ layout, selectedZoneId, onSelectZone }: VenueMapProps) {
  const { venue, zones } = layout

  // Zones with full positional data are rendered on the SVG. The rest fall
  // through to the chip row so a half-configured event still works.
  const placedZones = zones.filter(isPlaced)
  const unplacedZones = zones.filter((z) => !isPlaced(z))

  // The canvas size comes from the venue config. If the venue itself has no
  // size, we have nothing to lay out — show the empty state.
  if (!venue.layoutWidth || !venue.layoutHeight) {
    return <UnconfiguredVenue zones={zones} onSelectZone={onSelectZone} />
  }

  // Render order is by zIndex ascending (later items paint on top), then
  // by displayOrder as a tiebreaker. Both come from the backend.
  const ordered = [...placedZones].sort((a, b) => {
    const za = a.zIndex ?? 0
    const zb = b.zIndex ?? 0
    if (za !== zb) return za - zb
    return (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  })

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Choose a section
        </h3>
        <span className="text-xs text-muted-foreground">
          Tap any zone to see its seats
        </span>
      </div>

      <div className="rounded-xl border border-border bg-gradient-to-b from-muted/40 to-background p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${venue.layoutWidth} ${venue.layoutHeight}`}
          className="w-full h-auto"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${venue.name} venue map`}
        >
          {/* Optional venue background image (floor plan / photo) */}
          {venue.mapImageUrl && (
            <image
              href={venue.mapImageUrl}
              x={0}
              y={0}
              width={venue.layoutWidth}
              height={venue.layoutHeight}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.55}
            />
          )}

          {/* Stage — venue-level feature, position comes from venue.stageX/Y/W/H.
              If null (legacy data), fall back to a strip at the top derived
              from the canvas dimensions (no hardcoded constants). Explicit
              hex fill so the stage is always visible regardless of theme. */}
          <Stage venue={venue} />

          {ordered.map((z) => (
            <ZoneShapeNode
              key={z.id}
              zone={z}
              isSelected={selectedZoneId === z.id}
              onClick={() => onSelectZone(z.id)}
            />
          ))}
        </svg>
      </div>

      {/* Chip row — also serves as a fallback selector for unplaced zones */}
      <div className="flex flex-wrap gap-2">
        {[...placedZones, ...unplacedZones].map((z) => {
          const color = z.fillColor || ZONE_TYPE_COLORS[z.type] || '#6B7280'
          const isActive = z.id === selectedZoneId
          const isDisabled = z.status !== 'AVAILABLE'
          const isUnplaced = !isPlaced(z)
          return (
            <button
              key={z.id}
              onClick={() => !isDisabled && onSelectZone(z.id)}
              disabled={isDisabled}
              title={isUnplaced ? 'This zone has no map position yet' : z.name}
              className={cn(
                'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                isActive
                  ? 'ring-2 ring-offset-1 ring-primary border-primary'
                  : 'border-border hover:border-primary/40',
                isDisabled && 'opacity-50 cursor-not-allowed line-through',
                isUnplaced && 'border-dashed'
              )}
              style={{ backgroundColor: `${color}15`, color }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span>{z.name}</span>
              <span className="text-foreground/70">
                ฿{Number(z.price).toLocaleString()}
              </span>
              {isUnplaced && (
                <span className="ml-1 text-[10px] uppercase tracking-wider opacity-70">
                  unplaced
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function isPlaced(z: ApiZoneLayout): boolean {
  if (z.shape === 'POLYGON') return !!z.polygonPoints
  return (
    z.layoutX != null &&
    z.layoutY != null &&
    z.layoutWidth != null &&
    z.layoutHeight != null
  )
}

/**
 * Stage banner. Reads coords from the venue; falls back to a strip across
 * the top of the canvas if the venue doesn't have stage coords yet (legacy
 * data, or admin hasn't customized).
 *
 * Uses explicit hex colors so the stage is guaranteed visible regardless of
 * the user's theme — Tailwind's `fill-foreground` was failing on some setups.
 */
function Stage({ venue }: { venue: ApiVenueLayout }) {
  const w = venue.layoutWidth ?? 1000
  const stageX = venue.stageX ?? Math.round(w * 0.2)
  const stageY = venue.stageY ?? 20
  const stageW = venue.stageWidth ?? Math.round(w * 0.6)
  const stageH = venue.stageHeight ?? 80
  // Font size scales with stage height so it stays readable on tall stages.
  const fontSize = Math.max(14, Math.min(40, Math.round(stageH * 0.4)))
  return (
    <g aria-label="Stage">
      <rect
        x={stageX}
        y={stageY}
        width={stageW}
        height={stageH}
        rx={Math.min(14, stageH * 0.2)}
        fill="#0f172a"
        stroke="#0f172a"
      />
      <text
        x={stageX + stageW / 2}
        y={stageY + stageH / 2 + fontSize * 0.35}
        textAnchor="middle"
        fill="#ffffff"
        style={{ fontSize, fontWeight: 800, letterSpacing: 6 }}
      >
        STAGE
      </text>
    </g>
  )
}

function UnconfiguredVenue({
  zones,
  onSelectZone,
}: {
  zones: ApiZoneLayout[]
  onSelectZone: (id: number) => void
}) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center text-sm text-muted-foreground">
        <p className="font-medium">No venue map is configured for this event.</p>
        <p className="mt-1 text-xs">
          An admin needs to set the venue&apos;s layout dimensions and place each
          zone on the map. You can still select a zone below.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {zones.map((z) => {
          const color = z.fillColor || ZONE_TYPE_COLORS[z.type] || '#6B7280'
          const isDisabled = z.status !== 'AVAILABLE'
          return (
            <button
              key={z.id}
              onClick={() => !isDisabled && onSelectZone(z.id)}
              disabled={isDisabled}
              className={cn(
                'rounded-full border border-dashed px-3 py-1.5 text-xs font-medium',
                isDisabled && 'opacity-50 line-through cursor-not-allowed'
              )}
              style={{ backgroundColor: `${color}15`, color, borderColor: color }}
            >
              {z.name} • ฿{Number(z.price).toLocaleString()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Renders a single zone using its declared shape. Falls back to a rectangle
 * if the shape is missing. The label is positioned at the zone center plus
 * the configured (labelOffsetX, labelOffsetY) — also data-driven.
 */
function ZoneShapeNode({
  zone,
  isSelected,
  onClick,
}: {
  zone: ApiZoneLayout
  isSelected: boolean
  onClick: () => void
}) {
  const fill = zone.fillColor || ZONE_TYPE_COLORS[zone.type] || '#6B7280'
  const stroke = zone.borderColor || fill
  const isDisabled = zone.status !== 'AVAILABLE'

  // Geometry for rect-based shapes
  const x = zone.layoutX ?? 0
  const y = zone.layoutY ?? 0
  const w = zone.layoutWidth ?? 0
  const h = zone.layoutHeight ?? 0

  // Rotation pivot — polygon centroid for POLYGON, rect center otherwise.
  // Both pivots come from data (the polygon points or the rect dimensions).
  const polyPts = zone.shape === 'POLYGON' ? parsePolygon(zone.polygonPoints) : []
  const pivot =
    zone.shape === 'POLYGON' ? polygonCentroid(polyPts) : { x: x + w / 2, y: y + h / 2 }
  const cx = pivot.x
  const cy = pivot.y

  const transform =
    zone.rotationDeg && zone.rotationDeg !== 0
      ? `rotate(${zone.rotationDeg} ${cx} ${cy})`
      : undefined

  let geometry: React.ReactNode = null
  switch (zone.shape) {
    case 'ELLIPSE':
      geometry = (
        <ellipse
          cx={cx}
          cy={cy}
          rx={w / 2}
          ry={h / 2}
          fill={`${fill}22`}
          stroke={stroke}
          strokeWidth={isSelected ? 5 : 2.5}
        />
      )
      break

    case 'POLYGON': {
      // polygonPoints is a JSON array of [x, y] pairs in venue coords
      // (parsed once above into polyPts).
      if (polyPts.length === 0) return null
      const polyStr = polyPts.map(([px, py]) => `${px},${py}`).join(' ')
      geometry = (
        <polygon
          points={polyStr}
          fill={`${fill}22`}
          stroke={stroke}
          strokeWidth={isSelected ? 5 : 2.5}
        />
      )
      break
    }

    case 'ROUND_RECT':
      geometry = (
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={Math.min(w, h) * 0.18}
          fill={`${fill}22`}
          stroke={stroke}
          strokeWidth={isSelected ? 5 : 2.5}
        />
      )
      break

    case 'RECT':
    default:
      geometry = (
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={6}
          fill={`${fill}22`}
          stroke={stroke}
          strokeWidth={isSelected ? 5 : 2.5}
        />
      )
  }

  // Label placement uses the same pivot as rotation, plus the configured
  // labelOffsetX/Y from the backend.
  const labelX = cx + (zone.labelOffsetX ?? 0)
  const labelY = cy + (zone.labelOffsetY ?? 0)

  return (
    <g
      onClick={isDisabled ? undefined : onClick}
      style={{ cursor: isDisabled ? 'not-allowed' : 'pointer' }}
      opacity={isDisabled ? 0.4 : 1}
      transform={transform}
    >
      {geometry}
      <text
        x={labelX}
        y={labelY - 4}
        textAnchor="middle"
        style={{ fontSize: 18, fontWeight: 700, fill }}
      >
        {zone.name}
      </text>
      <text
        x={labelX}
        y={labelY + 18}
        textAnchor="middle"
        style={{ fontSize: 13, fill, opacity: 0.85 }}
      >
        ฿{Number(zone.price).toLocaleString()}
      </text>
    </g>
  )
}

function parsePolygon(json: string | null | undefined): [number, number][] {
  if (!json) return []
  try {
    const parsed = JSON.parse(json)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (p) =>
          Array.isArray(p) &&
          p.length === 2 &&
          typeof p[0] === 'number' &&
          typeof p[1] === 'number'
      )
      .map((p) => [p[0] as number, p[1] as number])
  } catch {
    return []
  }
}

/** Average vertex position — good enough for a label anchor. */
function polygonCentroid(points: [number, number][]): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 }
  const sum = points.reduce(
    (acc, [x, y]) => ({ x: acc.x + x, y: acc.y + y }),
    { x: 0, y: 0 }
  )
  return { x: sum.x / points.length, y: sum.y / points.length }
}
