'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

/**
 * Visual drag-and-drop editor for venue zone layouts.
 *
 * - Drag a zone's body to move it
 * - 8 handles (4 corners + 4 edges) resize it like an image
 * - 10px snap-to-grid, constrained to the venue canvas
 * - Local state during drag, single PUT on mouseup (`onCommit`)
 * - Click empty canvas to deselect; click a zone to select
 *
 * Does NOT change zone metadata (name, price, type, parentZone, etc.) —
 * use the existing zone modal for that. This component only owns layoutX,
 * layoutY, layoutWidth, layoutHeight.
 */

export interface EditorZone {
  id: number
  name: string
  type: string
  layoutX?: number | null
  layoutY?: number | null
  layoutWidth?: number | null
  layoutHeight?: number | null
  rotationDeg?: number | null
  zIndex?: number | null
  shape?: 'RECT' | 'ROUND_RECT' | 'ELLIPSE' | 'POLYGON' | null
  fillColor?: string | null
}

export interface EditorLayoutPatch {
  layoutX: number
  layoutY: number
  layoutWidth: number
  layoutHeight: number
}

interface Props {
  width: number
  height: number
  mapImageUrl?: string | null
  /** Stage coords from the venue. If null, renders a default top strip
   *  computed from canvas dimensions. */
  stageX?: number | null
  stageY?: number | null
  stageWidth?: number | null
  stageHeight?: number | null
  zones: EditorZone[]
  selectedZoneId: number | null
  onSelectZone: (id: number | null) => void
  onCommit: (zoneId: number, patch: EditorLayoutPatch) => Promise<void> | void
  /** Called when the admin clicks "Place" on an unplaced zone — same shape
   *  as onCommit but used to give the zone its first position. */
  onPlaceUnplaced: (zoneId: number, patch: EditorLayoutPatch) => Promise<void> | void
}

const TYPE_COLORS: Record<string, string> = {
  VIP: '#DC2626',
  PREMIUM: '#F97316',
  STANDARD: '#22C55E',
  ECONOMY: '#3B82F6',
}

const SNAP = 10
const MIN_W = 60
const MIN_H = 40

// Handles in order: corners (nw,ne,se,sw) then edges (n,e,s,w)
type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

type DragState =
  | {
      type: 'move'
      zoneId: number
      startMouseX: number
      startMouseY: number
      startX: number
      startY: number
      w: number
      h: number
    }
  | {
      type: 'resize'
      zoneId: number
      handle: HandleId
      startMouseX: number
      startMouseY: number
      startX: number
      startY: number
      startW: number
      startH: number
    }

const isPlaced = (z: EditorZone): boolean =>
  z.layoutX != null &&
  z.layoutY != null &&
  z.layoutWidth != null &&
  z.layoutHeight != null

export function ZoneLayoutEditor({
  width,
  height,
  mapImageUrl,
  stageX,
  stageY,
  stageWidth,
  stageHeight,
  zones,
  selectedZoneId,
  onSelectZone,
  onCommit,
  onPlaceUnplaced,
}: Props) {
  // Stage with sensible defaults derived from canvas dimensions.
  const sX = stageX ?? Math.round(width * 0.2)
  const sY = stageY ?? 20
  const sW = stageWidth ?? Math.round(width * 0.6)
  const sH = stageHeight ?? 80
  const sFontSize = Math.max(12, Math.min(32, Math.round(sH * 0.35)))
  const svgRef = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<DragState | null>(null)
  // Local optimistic geometry shown during drag — never touches the parent
  // until mouseup, so we don't fire one PUT per pixel.
  const [override, setOverride] = useState<{
    zoneId: number
    x: number
    y: number
    w: number
    h: number
  } | null>(null)

  const placed = zones
    .filter(isPlaced)
    .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
  const unplaced = zones.filter((z) => !isPlaced(z))

  // Convert a screen (clientX, clientY) into SVG-canvas coords so dragging
  // works correctly regardless of how the SVG was scaled by the browser.
  const screenToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const pt = svg.createSVGPoint()
    pt.x = clientX
    pt.y = clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return { x: 0, y: 0 }
    const t = pt.matrixTransform(ctm.inverse())
    return { x: t.x, y: t.y }
  }, [])

  const snap = (n: number) => Math.round(n / SNAP) * SNAP
  const clamp = (n: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, n))

  // Global mousemove/mouseup so the drag continues even when the cursor
  // leaves the SVG (standard pattern for drag-and-drop UIs).
  useEffect(() => {
    if (!drag) return

    const onMove = (e: MouseEvent) => {
      const { x: mx, y: my } = screenToSvg(e.clientX, e.clientY)

      if (drag.type === 'move') {
        const dx = mx - drag.startMouseX
        const dy = my - drag.startMouseY
        const newX = clamp(snap(drag.startX + dx), 0, width - drag.w)
        const newY = clamp(snap(drag.startY + dy), 0, height - drag.h)
        setOverride({ zoneId: drag.zoneId, x: newX, y: newY, w: drag.w, h: drag.h })
        return
      }

      // Resize — figure out the new x/y/w/h based on which handle is grabbed.
      const dx = mx - drag.startMouseX
      const dy = my - drag.startMouseY
      let nx = drag.startX
      let ny = drag.startY
      let nw = drag.startW
      let nh = drag.startH

      if (drag.handle.includes('e')) nw = drag.startW + dx
      if (drag.handle.includes('s')) nh = drag.startH + dy
      if (drag.handle.includes('w')) {
        nx = drag.startX + dx
        nw = drag.startW - dx
      }
      if (drag.handle.includes('n')) {
        ny = drag.startY + dy
        nh = drag.startH - dy
      }

      // Enforce minimum size by pushing the opposite edge instead of going
      // negative — feels natural when you drag past the other side.
      if (nw < MIN_W) {
        if (drag.handle.includes('w')) nx = drag.startX + drag.startW - MIN_W
        nw = MIN_W
      }
      if (nh < MIN_H) {
        if (drag.handle.includes('n')) ny = drag.startY + drag.startH - MIN_H
        nh = MIN_H
      }

      // Snap and clamp inside canvas bounds.
      nx = clamp(snap(nx), 0, width - MIN_W)
      ny = clamp(snap(ny), 0, height - MIN_H)
      nw = clamp(snap(nw), MIN_W, width - nx)
      nh = clamp(snap(nh), MIN_H, height - ny)

      setOverride({ zoneId: drag.zoneId, x: nx, y: ny, w: nw, h: nh })
    }

    const onUp = async () => {
      // Capture the final geometry, clear drag state, then PUT to backend.
      const final = override
      setDrag(null)
      if (final) {
        try {
          await onCommit(final.zoneId, {
            layoutX: final.x,
            layoutY: final.y,
            layoutWidth: final.w,
            layoutHeight: final.h,
          })
        } finally {
          setOverride(null)
        }
      }
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [drag, override, width, height, screenToSvg, onCommit])

  const startMove = (e: React.MouseEvent, z: EditorZone) => {
    e.stopPropagation()
    onSelectZone(z.id)
    const { x: mx, y: my } = screenToSvg(e.clientX, e.clientY)
    setDrag({
      type: 'move',
      zoneId: z.id,
      startMouseX: mx,
      startMouseY: my,
      startX: z.layoutX!,
      startY: z.layoutY!,
      w: z.layoutWidth!,
      h: z.layoutHeight!,
    })
    setOverride({
      zoneId: z.id,
      x: z.layoutX!,
      y: z.layoutY!,
      w: z.layoutWidth!,
      h: z.layoutHeight!,
    })
  }

  const startResize = (e: React.MouseEvent, z: EditorZone, handle: HandleId) => {
    e.stopPropagation()
    onSelectZone(z.id)
    const { x: mx, y: my } = screenToSvg(e.clientX, e.clientY)
    setDrag({
      type: 'resize',
      zoneId: z.id,
      handle,
      startMouseX: mx,
      startMouseY: my,
      startX: z.layoutX!,
      startY: z.layoutY!,
      startW: z.layoutWidth!,
      startH: z.layoutHeight!,
    })
    setOverride({
      zoneId: z.id,
      x: z.layoutX!,
      y: z.layoutY!,
      w: z.layoutWidth!,
      h: z.layoutHeight!,
    })
  }

  const placeUnplaced = (z: EditorZone) => {
    // Drop the zone in the upper-left of the canvas with a default size,
    // then the admin can drag it where they want.
    const w = 200
    const h = 140
    onPlaceUnplaced(z.id, {
      layoutX: 40,
      layoutY: 140,
      layoutWidth: w,
      layoutHeight: h,
    })
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Drag a zone to move it. Drag the corner / edge handles to resize.
          Snaps to {SNAP}px.
        </p>
        {selectedZoneId && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => onSelectZone(null)}
          >
            Deselect
          </Button>
        )}
      </div>

      <div className="rounded-md border bg-background p-2">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[480px] select-none"
          preserveAspectRatio="xMidYMid meet"
          style={{ cursor: drag ? 'grabbing' : 'default' }}
          onClick={() => onSelectZone(null)}
        >
          {/* Optional venue background */}
          {mapImageUrl && (
            <image
              href={mapImageUrl}
              x={0}
              y={0}
              width={width}
              height={height}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.4}
            />
          )}

          {/* Light grid for visual snap reference */}
          <defs>
            <pattern
              id="zoneGrid"
              width={SNAP}
              height={SNAP}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={`M ${SNAP} 0 L 0 0 0 ${SNAP}`}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect x={0} y={0} width={width} height={height} fill="url(#zoneGrid)" />

          {/* Stage — venue-level feature. Explicit colors so it's always
              visible regardless of theme. */}
          <rect
            x={sX}
            y={sY}
            width={sW}
            height={sH}
            rx={Math.min(12, sH * 0.2)}
            fill="#0f172a"
          />
          <text
            x={sX + sW / 2}
            y={sY + sH / 2 + sFontSize * 0.35}
            textAnchor="middle"
            fill="#ffffff"
            style={{ fontSize: sFontSize, fontWeight: 800, letterSpacing: 6 }}
          >
            STAGE
          </text>

          {/* Zones */}
          {placed.map((z) => {
            const isOverridden = override?.zoneId === z.id
            const x = isOverridden ? override!.x : z.layoutX!
            const y = isOverridden ? override!.y : z.layoutY!
            const w = isOverridden ? override!.w : z.layoutWidth!
            const h = isOverridden ? override!.h : z.layoutHeight!
            const isSelected = selectedZoneId === z.id
            const fill = z.fillColor || TYPE_COLORS[z.type] || '#6B7280'
            const cx = x + w / 2
            const cy = y + h / 2
            const transform =
              z.rotationDeg && z.rotationDeg !== 0
                ? `rotate(${z.rotationDeg} ${cx} ${cy})`
                : undefined

            return (
              <g key={z.id} transform={transform}>
                {/* Body — the click-to-select & drag-to-move target */}
                {z.shape === 'ELLIPSE' ? (
                  <ellipse
                    cx={cx}
                    cy={cy}
                    rx={w / 2}
                    ry={h / 2}
                    fill={`${fill}33`}
                    stroke={fill}
                    strokeWidth={isSelected ? 3 : 2}
                    onMouseDown={(e) => startMove(e, z)}
                    style={{ cursor: 'grab' }}
                  />
                ) : (
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={
                      z.shape === 'ROUND_RECT'
                        ? Math.min(w, h) * 0.18
                        : 6
                    }
                    fill={`${fill}33`}
                    stroke={fill}
                    strokeWidth={isSelected ? 3 : 2}
                    onMouseDown={(e) => startMove(e, z)}
                    style={{ cursor: 'grab' }}
                  />
                )}

                {/* Label */}
                <text
                  x={cx}
                  y={cy + 5}
                  textAnchor="middle"
                  pointerEvents="none"
                  style={{ fontSize: 14, fontWeight: 700, fill }}
                >
                  {z.name}
                </text>

                {/* Live coords during drag (helps admin land exact values) */}
                {isOverridden && (
                  <text
                    x={x + 4}
                    y={y - 4}
                    pointerEvents="none"
                    style={{ fontSize: 11, fill }}
                  >
                    {x},{y} · {w}×{h}
                  </text>
                )}

                {/* 8 resize handles — only shown for the selected zone */}
                {isSelected && (
                  <ResizeHandles
                    x={x}
                    y={y}
                    w={w}
                    h={h}
                    color={fill}
                    onStartResize={(handle, e) => startResize(e, z, handle)}
                  />
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Unplaced zones — admin can drop them onto the canvas with one click */}
      {unplaced.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed p-2">
          <span className="text-xs text-muted-foreground">Unplaced:</span>
          {unplaced.map((z) => {
            const fill = z.fillColor || TYPE_COLORS[z.type] || '#6B7280'
            return (
              <button
                key={z.id}
                onClick={() => placeUnplaced(z)}
                className="rounded-full border border-dashed px-3 py-1 text-xs font-medium hover:bg-muted"
                style={{ color: fill, borderColor: fill }}
                title="Place this zone on the map"
              >
                {z.name} · place
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** Eight little squares around the selected zone — corners + edges. */
function ResizeHandles({
  x,
  y,
  w,
  h,
  color,
  onStartResize,
}: {
  x: number
  y: number
  w: number
  h: number
  color: string
  onStartResize: (handle: HandleId, e: React.MouseEvent) => void
}) {
  const HANDLE_SIZE = 10
  const half = HANDLE_SIZE / 2

  // Each handle: id, center (cx, cy), cursor.
  const handles: { id: HandleId; cx: number; cy: number; cursor: string }[] = [
    { id: 'nw', cx: x,         cy: y,         cursor: 'nwse-resize' },
    { id: 'n',  cx: x + w / 2, cy: y,         cursor: 'ns-resize' },
    { id: 'ne', cx: x + w,     cy: y,         cursor: 'nesw-resize' },
    { id: 'e',  cx: x + w,     cy: y + h / 2, cursor: 'ew-resize' },
    { id: 'se', cx: x + w,     cy: y + h,     cursor: 'nwse-resize' },
    { id: 's',  cx: x + w / 2, cy: y + h,     cursor: 'ns-resize' },
    { id: 'sw', cx: x,         cy: y + h,     cursor: 'nesw-resize' },
    { id: 'w',  cx: x,         cy: y + h / 2, cursor: 'ew-resize' },
  ]

  return (
    <g>
      {handles.map((h) => (
        <rect
          key={h.id}
          x={h.cx - half}
          y={h.cy - half}
          width={HANDLE_SIZE}
          height={HANDLE_SIZE}
          fill="white"
          stroke={color}
          strokeWidth={1.5}
          style={{ cursor: h.cursor }}
          onMouseDown={(e) => onStartResize(h.id, e)}
        />
      ))}
    </g>
  )
}
