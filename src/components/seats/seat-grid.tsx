'use client'

import type { ApiSeat, ApiZone } from '@/lib/types'
import { ZONE_TYPE_COLORS } from '@/lib/types'
import { cn } from '@/lib/utils'

interface SeatGridProps {
  seats: ApiSeat[]
  zones: ApiZone[]
  isInCart: (seatId: number) => boolean
  onSeatClick: (seat: ApiSeat) => void
}

const SEATS_PER_ROW = 20

export function SeatGrid({ seats, zones, isInCart, onSeatClick }: SeatGridProps) {
  // Group: zone -> row -> seats
  const byZone = zones
    .map((zone) => {
      const zoneSeats = seats.filter((s) => s.zoneId === zone.id)
      const byRow = zoneSeats.reduce(
        (acc, s) => {
          if (!acc[s.rowLabel]) acc[s.rowLabel] = []
          acc[s.rowLabel].push(s)
          return acc
        },
        {} as Record<string, ApiSeat[]>
      )
      const sortedRows = Object.keys(byRow).sort()
      return { zone, byRow, sortedRows, seatCount: zoneSeats.length }
    })
    .filter((z) => z.seatCount > 0)

  if (byZone.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
        No seats have been configured for this event yet.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stage indicator */}
      <div className="rounded-xl bg-gradient-to-b from-primary/30 to-primary/10 py-3 text-center">
        <span className="text-sm font-bold tracking-widest">STAGE</span>
      </div>

      {byZone.map(({ zone, byRow, sortedRows }) => {
        const color = ZONE_TYPE_COLORS[zone.type] || '#6B7280'
        const isClosed = zone.status !== 'AVAILABLE'
        return (
          <div key={zone.id} className="rounded-xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
                <h3 className="font-semibold">{zone.name}</h3>
                <span className="text-xs rounded bg-muted px-2 py-0.5 text-muted-foreground">
                  {zone.type}
                </span>
              </div>
              <div className="text-sm font-bold text-primary">
                ฿ {Number(zone.price).toLocaleString()}
              </div>
            </div>

            {isClosed && (
              <p className="mb-2 text-xs text-destructive">
                Zone is {zone.status.toLowerCase().replace('_', ' ')}
              </p>
            )}

            <div className="space-y-1.5 overflow-x-auto">
              {sortedRows.map((row) => (
                <div key={row} className="flex items-center gap-1.5">
                  <span className="w-8 shrink-0 text-xs font-mono font-semibold text-muted-foreground">
                    {row}
                  </span>
                  <div
                    className="grid gap-1"
                    style={{ gridTemplateColumns: `repeat(${SEATS_PER_ROW}, minmax(0, 1fr))` }}
                  >
                    {byRow[row]
                      .sort((a, b) => a.seatNumber - b.seatNumber)
                      .map((seat) => {
                        const selected = isInCart(seat.id)
                        const disabled =
                          isClosed || seat.status === 'BOOKED' || seat.status === 'LOCKED'
                        return (
                          <button
                            key={seat.id}
                            onClick={() => !disabled && onSeatClick(seat)}
                            disabled={disabled}
                            title={`${seat.rowLabel}${seat.seatNumber} • ${zone.name} • ฿${seat.price} • ${seat.status}`}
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
          </div>
        )
      })}

      {/* Legend */}
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className="h-4 w-4 rounded border"
              style={{ borderColor: '#22C55E', backgroundColor: '#22C55E33' }}
            />
            Available
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="h-4 w-4 rounded border ring-2 ring-primary ring-offset-1"
              style={{ backgroundColor: '#22C55E', borderColor: '#22C55E' }}
            />
            Selected
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded bg-muted opacity-30 border" />
            Locked / Booked
          </div>
        </div>
      </div>
    </div>
  )
}
