'use client'

import type { ApiSeatLayout, ApiZoneLayout } from '@/lib/types'
import { ZONE_TYPE_COLORS } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Users } from 'lucide-react'

interface SeatGridProps {
  zone: ApiZoneLayout
  /**
   * If the user navigated here via the venue map, you may want to show all the
   * other zones too so they can switch back. Optional — pass an empty array
   * to hide the zone in front of the stage hint.
   */
  zonesInFrontOfStage?: ApiZoneLayout[]
  isInCart: (seatId: number) => boolean
  onSeatClick: (seat: ApiSeatLayout) => void
  onBackToMap?: () => void
}

/**
 * Renders the seats of a single zone using their (rowIndex, colIndex) grid
 * coordinates — NOT the raw DB array order — and orients the STAGE label
 * according to `zone.stageDirection`:
 *
 *   NORTH  → stage on top    (e.g. VIP, Premium)
 *   SOUTH  → stage on bottom (rare, behind-stage zones)
 *   EAST   → stage on right  (upper-LEFT side stand)
 *   WEST   → stage on left   (upper-RIGHT side stand)
 *
 * For NORTH zones that are *behind* another section (e.g. Premium sits behind
 * VIP), pass the in-front zones via `zonesInFrontOfStage` so we can render
 * a thin "VIP section" hint between the stage and the seat block.
 */
export function SeatGrid({
  zone,
  zonesInFrontOfStage = [],
  isInCart,
  onSeatClick,
  onBackToMap,
}: SeatGridProps) {
  const color = ZONE_TYPE_COLORS[zone.type] || '#6B7280'
  const isClosed = zone.status !== 'AVAILABLE'

  // Build a 2D matrix [row][col] using rowIndex/colIndex from the API.
  // This is what makes the visual order match real concert layout instead
  // of whatever order the rows happen to come out of the DB.
  //
  // The matrix MUST be at least as large as the highest (rowIndex, colIndex)
  // present in the seat data — otherwise the bounds check below silently
  // drops seats, which used to cause "20 seats added but only 1 renders"
  // when the admin's configured rowCount/colCount was smaller than the
  // actual seats added. Take max(configured, fromSeats, 1).
  const seatRowMax = zone.seats.length
    ? Math.max(...zone.seats.map((s) => s.rowIndex + 1))
    : 0
  const seatColMax = zone.seats.length
    ? Math.max(...zone.seats.map((s) => s.colIndex + 1))
    : 0
  const rowCount = Math.max(zone.rowCount ?? 0, seatRowMax, 1)
  const colCount = Math.max(zone.colCount ?? 0, seatColMax, 1)

  const matrix: (ApiSeatLayout | null)[][] = Array.from({ length: rowCount }, () =>
    Array.from({ length: colCount }, () => null)
  )
  for (const seat of zone.seats) {
    if (seat.rowIndex < rowCount && seat.colIndex < colCount) {
      matrix[seat.rowIndex][seat.colIndex] = seat
    }
  }

  // Stable row labels: "front" row should be closest to the stage.
  // We index by rowIndex but display the label that the seat carries.
  const rowLabels: string[] = matrix.map(
    (row) => row.find((s) => s !== null)?.rowLabel ?? ''
  )

  const direction = zone.stageDirection ?? 'NORTH'
  const isHorizontalStage = direction === 'EAST' || direction === 'WEST'

  return (
    <div className="space-y-3">
      {/* Header with back button + zone meta */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBackToMap && (
            <button
              onClick={onBackToMap}
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              ← Back to map
            </button>
          )}
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-sm font-semibold">{zone.name}</span>
            <span className="text-xs text-muted-foreground">
              ฿{Number(zone.price).toLocaleString()}
            </span>
          </div>
        </div>
        {isClosed && (
          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
            {zone.status.toLowerCase().replace('_', ' ')}
          </span>
        )}
      </div>

      {/*
        Layout strategy:
          - NORTH/SOUTH stages → flex-col, stage on top or bottom
          - EAST/WEST stages   → flex-row, stage on right or left

        For each variant we draw the stage label and (optionally) a thin "X
        section in front" hint, then the seat matrix.
      */}
      <div
        className={cn(
          'rounded-xl border border-border bg-card p-4',
          isHorizontalStage ? 'flex gap-4' : 'flex flex-col gap-3',
          direction === 'SOUTH' && 'flex-col-reverse',
          direction === 'WEST' && 'flex-row-reverse'
        )}
      >
        {/* Stage banner — explicit colors so it's always visible */}
        <div
          className={cn(
            'flex items-center justify-center rounded-lg font-extrabold tracking-widest shadow-sm',
            isHorizontalStage
              ? 'w-20 [writing-mode:vertical-rl] py-4 text-sm'
              : 'h-14 px-4 text-base'
          )}
          style={{
            backgroundColor: '#0f172a',
            color: '#ffffff',
            letterSpacing: 6,
          }}
        >
          STAGE
        </div>

        {/* "In front of stage" section hints — render one chunky colored
            block per zone so the user clearly sees what's between them
            and the stage (e.g. for Premium: "VIP section in front"). */}
        {zonesInFrontOfStage.length > 0 && (
          <div
            className={cn(
              isHorizontalStage ? 'flex gap-1.5' : 'flex flex-col gap-1.5'
            )}
          >
            {zonesInFrontOfStage.map((zif) => {
              const c = zif.fillColor || ZONE_TYPE_COLORS[zif.type] || '#6B7280'
              return (
                <div
                  key={zif.id}
                  className={cn(
                    'flex items-center justify-center rounded-lg border-2 font-bold',
                    isHorizontalStage
                      ? 'w-16 [writing-mode:vertical-rl] py-3 text-xs'
                      : 'h-14 px-4 text-sm gap-2'
                  )}
                  style={{
                    borderColor: c,
                    backgroundColor: `${c}1f`, // ~12% opacity
                    color: c,
                  }}
                  title={`${zif.name} section is between you and the stage`}
                >
                  {!isHorizontalStage && <Users className="h-4 w-4" />}
                  <span className="uppercase tracking-wider">{zif.name}</span>
                  {!isHorizontalStage && (
                    <span className="text-[10px] font-medium opacity-70 normal-case tracking-normal">
                      section in front
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* The seat matrix itself */}
        <div className="flex-1 overflow-x-auto">
          <SeatMatrix
            matrix={matrix}
            rowLabels={rowLabels}
            color={color}
            isClosed={isClosed}
            isInCart={isInCart}
            onSeatClick={onSeatClick}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <Swatch color={color} label="Available" />
          <Swatch color={color} label="Selected" filled ring />
          <Swatch color="#9CA3AF" label="Booked" muted />
          <Swatch color="#9CA3AF" label="Unavailable" muted />
        </div>
      </div>
    </div>
  )
}

function SeatMatrix({
  matrix,
  rowLabels,
  color,
  isClosed,
  isInCart,
  onSeatClick,
}: {
  matrix: (ApiSeatLayout | null)[][]
  rowLabels: string[]
  color: string
  isClosed: boolean
  isInCart: (seatId: number) => boolean
  onSeatClick: (seat: ApiSeatLayout) => void
}) {
  return (
    <div className="space-y-1.5 pb-2">
      {matrix.map((row, rIdx) => (
        <div key={rIdx} className="flex items-center gap-1.5 min-w-max">
          <span className="w-8 shrink-0 text-xs font-mono font-semibold text-muted-foreground">
            {rowLabels[rIdx]}
          </span>
          <div className="flex gap-1">
            {row.map((seat, cIdx) => {
              if (seat === null) {
                // Aisle / gap — preserves the spatial layout instead of
                // collapsing the row when seats aren't contiguous.
                return <span key={`gap-${rIdx}-${cIdx}`} className="h-7 w-7" />
              }
              const selected = isInCart(seat.id)
              const disabled =
                isClosed || seat.status === 'BOOKED' || seat.status === 'LOCKED'
              return (
                <button
                  key={seat.id}
                  onClick={() => !disabled && onSeatClick(seat)}
                  disabled={disabled}
                  title={`${seat.rowLabel}${seat.seatNumber} • ${seat.status}`}
                  className={cn(
                    'h-7 w-7 rounded text-[10px] font-mono font-semibold transition-all',
                    'flex items-center justify-center border',
                    selected && 'ring-2 ring-offset-1 ring-primary',
                    disabled && 'cursor-not-allowed opacity-30 bg-muted',
                    !disabled && 'cursor-pointer hover:scale-110 hover:shadow-sm'
                  )}
                  style={{
                    backgroundColor: selected
                      ? color
                      : disabled
                        ? undefined
                        : `${color}33`,
                    borderColor: color,
                    color: selected ? '#fff' : color,
                  }}
                >
                  {seat.seatNumber}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function Swatch({
  color,
  label,
  filled,
  ring,
  muted,
}: {
  color: string
  label: string
  filled?: boolean
  ring?: boolean
  muted?: boolean
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={cn('h-4 w-4 rounded border', ring && 'ring-2 ring-primary ring-offset-1')}
        style={{
          borderColor: color,
          backgroundColor: muted ? '#9CA3AF33' : filled ? color : `${color}33`,
        }}
      />
      {label}
    </div>
  )
}
