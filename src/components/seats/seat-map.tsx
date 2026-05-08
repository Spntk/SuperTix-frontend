'use client'

import { useState, useCallback, useRef } from 'react'
import { ZoomIn, ZoomOut, RotateCcw, Info, Maximize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { Seat, SeatZone } from '@/lib/types'
import { cn } from '@/lib/utils'

interface SeatMapProps {
  seats: Seat[]
  zones: SeatZone[]
  selectedSeats: Seat[]
  onSeatClick: (seat: Seat) => void
  isInCart: (seatId: string) => boolean
}

export function SeatMap({ seats, zones, selectedSeats, onSeatClick, isInCart }: SeatMapProps) {
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [hoveredSeat, setHoveredSeat] = useState<Seat | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const zoomIn = () => setScale((s) => Math.min(s + 0.25, 3))
  const zoomOut = () => setScale((s) => Math.max(s - 0.25, 0.5))
  const resetView = () => {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).tagName === 'circle') return
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
    },
    [position]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      })
    },
    [isDragging, dragStart]
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).tagName === 'circle') return
      const touch = e.touches[0]
      setIsDragging(true)
      setDragStart({ x: touch.clientX - position.x, y: touch.clientY - position.y })
    },
    [position]
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging) return
      const touch = e.touches[0]
      setPosition({
        x: touch.clientX - dragStart.x,
        y: touch.clientY - dragStart.y,
      })
    },
    [isDragging, dragStart]
  )

  const getZoneById = (zoneId: string) => zones.find((z) => z.id === zoneId)

  const getSeatStatus = (seat: Seat) => {
    if (seat.status === 'sold') return 'sold'
    if (isInCart(seat.id)) return 'selected'
    if (selectedSeats.some((s) => s.id === seat.id)) return 'selected'
    return 'available'
  }

  // Group seats by zone for rendering sections
  const seatsByZone = seats.reduce(
    (acc, seat) => {
      if (!acc[seat.zoneId]) acc[seat.zoneId] = []
      acc[seat.zoneId].push(seat)
      return acc
    },
    {} as Record<string, Seat[]>
  )

  const hoveredZone = hoveredSeat ? getZoneById(hoveredSeat.zoneId) : null

  return (
    <div className="flex flex-col">
      {/* Controls */}
      <div className="mb-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={zoomOut} className="h-8 w-8">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="min-w-[3.5rem] text-center text-sm text-muted-foreground font-medium">
            {Math.round(scale * 100)}%
          </span>
          <Button variant="outline" size="icon" onClick={zoomIn} className="h-8 w-8">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={resetView} className="h-8 w-8">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <Info className="h-4 w-4 shrink-0" />
          <span>Drag to pan, click seats to select</span>
        </div>
      </div>

      {/* Seat Map Container */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-xl border-2 border-border bg-gradient-to-b from-muted/50 to-muted/20"
        style={{ height: '550px', cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Hovered seat info overlay */}
        {hoveredSeat && hoveredZone && (
          <div className="absolute top-3 left-3 z-20 rounded-lg border border-border bg-background/95 backdrop-blur-sm px-3 py-2 shadow-lg">
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full ring-2 ring-background"
                style={{ backgroundColor: hoveredZone.color }}
              />
              <span className="font-semibold text-sm">{hoveredZone.name}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Row {hoveredSeat.row}, Seat {hoveredSeat.number}
            </p>
            <p className="text-sm font-bold text-primary mt-0.5">${hoveredZone.price}</p>
          </div>
        )}

        <svg
          viewBox="0 0 800 650"
          className="h-full w-full"
          style={{
            transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
          }}
        >
          {/* Background gradient */}
          <defs>
            <radialGradient id="stageGlow" cx="50%" cy="0%" r="60%">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="stageGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Stage glow effect */}
          <ellipse cx="400" cy="40" rx="350" ry="150" fill="url(#stageGlow)" />

          {/* Stage */}
          <g>
            <rect
              x="200"
              y="20"
              width="400"
              height="70"
              rx="12"
              fill="currentColor"
              className="text-foreground"
            />
            <rect x="200" y="20" width="400" height="70" rx="12" fill="url(#stageGradient)" />
            <rect
              x="200"
              y="80"
              width="400"
              height="8"
              fill="currentColor"
              className="text-primary"
              opacity="0.8"
            />
            <text
              x="400"
              y="62"
              textAnchor="middle"
              fill="currentColor"
              className="text-base font-bold tracking-widest"
              style={{ fill: 'var(--background)' }}
            >
              STAGE
            </text>
          </g>

          {/* Zone outlines/backgrounds */}
          {zones.map((zone) => {
            const zoneSeats = seatsByZone[zone.id] || []
            if (zoneSeats.length === 0) return null

            // Calculate bounding box for the zone
            const xs = zoneSeats.map((s) => s.x)
            const ys = zoneSeats.map((s) => s.y)
            const minX = Math.min(...xs) - 15
            const maxX = Math.max(...xs) + 15
            const minY = Math.min(...ys) - 15
            const maxY = Math.max(...ys) + 15

            return (
              <rect
                key={`zone-bg-${zone.id}`}
                x={minX}
                y={minY}
                width={maxX - minX}
                height={maxY - minY}
                rx="8"
                fill={zone.color}
                opacity="0.08"
                stroke={zone.color}
                strokeWidth="1"
                strokeOpacity="0.2"
              />
            )
          })}

          {/* Render seats */}
          <TooltipProvider delayDuration={0}>
            {Object.entries(seatsByZone).map(([zoneId, zoneSeats]) => {
              const zone = getZoneById(zoneId)
              if (!zone) return null

              return (
                <g key={zoneId}>
                  {zoneSeats.map((seat) => {
                    const status = getSeatStatus(seat)
                    const isHovered = hoveredSeat?.id === seat.id

                    return (
                      <g key={seat.id}>
                        {/* Seat circle */}
                        <circle
                          cx={seat.x}
                          cy={seat.y}
                          r={status === 'selected' ? 9 : isHovered ? 8 : 7}
                          className={cn(
                            'transition-all duration-100',
                            status === 'sold' && 'cursor-not-allowed',
                            status !== 'sold' && 'cursor-pointer'
                          )}
                          style={{
                            fill: status === 'sold' ? '#374151' : zone.color,
                            opacity: status === 'sold' ? 0.4 : 1,
                            stroke:
                              status === 'selected'
                                ? '#ffffff'
                                : isHovered
                                  ? '#ffffff'
                                  : 'rgba(0,0,0,0.2)',
                            strokeWidth: status === 'selected' ? 3 : isHovered ? 2 : 1,
                            filter:
                              status === 'selected'
                                ? 'drop-shadow(0 0 4px rgba(255,255,255,0.5))'
                                : undefined,
                          }}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (status !== 'sold') {
                              onSeatClick(seat)
                            }
                          }}
                          onMouseEnter={() => setHoveredSeat(seat)}
                          onMouseLeave={() => setHoveredSeat(null)}
                        />
                        {/* Selected indicator */}
                        {status === 'selected' && (
                          <text
                            x={seat.x}
                            y={seat.y + 1}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="#ffffff"
                            fontSize="8"
                            fontWeight="bold"
                            className="pointer-events-none select-none"
                          >
                            ✓
                          </text>
                        )}
                      </g>
                    )
                  })}
                </g>
              )
            })}
          </TooltipProvider>

          {/* Walkway indicators */}
          <text
            x="400"
            y="105"
            className="text-[10px] fill-muted-foreground/50 select-none"
            textAnchor="middle"
          >
            ── VIP SECTION ──
          </text>
          <text
            x="85"
            y="220"
            className="text-[10px] fill-muted-foreground/50 select-none"
            textAnchor="middle"
            transform="rotate(-90 85 220)"
          >
            LEFT WING
          </text>
          <text
            x="715"
            y="220"
            className="text-[10px] fill-muted-foreground/50 select-none"
            textAnchor="middle"
            transform="rotate(90 715 220)"
          >
            RIGHT WING
          </text>
          <text
            x="400"
            y="355"
            className="text-[10px] fill-muted-foreground/50 select-none"
            textAnchor="middle"
          >
            ── GENERAL ADMISSION ──
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 rounded-lg border border-border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {zones.map((zone) => (
            <div key={zone.id} className="flex items-center gap-2">
              <div
                className="h-4 w-4 rounded-full shadow-sm"
                style={{ backgroundColor: zone.color }}
              />
              <span className="text-sm font-medium">{zone.name}</span>
              <span className="text-xs text-muted-foreground">${zone.price}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full bg-muted-foreground/30 border border-muted-foreground/20" />
            <span className="text-sm text-muted-foreground">Sold</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full bg-primary ring-2 ring-white shadow-sm" />
            <span className="text-sm text-muted-foreground">Selected</span>
          </div>
        </div>
      </div>

      {/* Mobile tip */}
      <p className="mt-3 text-center text-xs text-muted-foreground sm:hidden">
        Pinch to zoom, tap seats to select
      </p>
    </div>
  )
}
