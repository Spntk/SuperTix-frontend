/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { use, useEffect, useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import { ArrowLeft, Ticket, X, ArrowRight, Calendar, Clock, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SeatGrid } from '@/components/seats/seat-grid'
import { VenueMap } from '@/components/seats/venue-map'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import api from '@/lib/axios'
import type { ApiEventLayout, ApiSeat, ApiSeatLayout, ApiZoneLayout } from '@/lib/types'
import { ZONE_TYPE_COLORS } from '@/lib/types'

interface TicketsPageProps {
  params: Promise<{ id: string }>
}

export default function TicketsPage({ params }: TicketsPageProps) {
  const { id } = use(params)
  const eventId = Number(id)
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const { items, addItem, removeItem, isInCart, total, clearCart } = useCart()

  const [layout, setLayout] = useState<ApiEventLayout | null>(null)
  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchLayout = useCallback(async () => {
    try {
      // Single endpoint that returns event + venue layout + zones + seats
      // (with live status from Redis). See EventLayoutService on the backend.
      const res = await api.get<ApiEventLayout>(`/event/${eventId}/layout`)
      setLayout(res.data)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        toast.error('Event not found')
      } else {
        toast.error('Failed to load event')
      }
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    fetchLayout()
  }, [fetchLayout])

  // Switching events should reset the cart so we don't mix seat ids across events.
  useEffect(() => {
    if (items.length > 0 && items[0].eventId !== eventId) {
      clearCart()
    }
  }, [eventId, items, clearCart])

  const selectedZone: ApiZoneLayout | null = useMemo(() => {
    if (!layout || selectedZoneId == null) return null
    return layout.zones.find((z) => z.id === selectedZoneId) ?? null
  }, [layout, selectedZoneId])

  /**
   * Adjacency / front-back chain comes straight from the API (resolved on the
   * server by walking the parentZone FK). No client-side geometry math.
   */
  const zonesInFront = useMemo<ApiZoneLayout[]>(() => {
    if (!layout || !selectedZone) return []
    const byId = new Map(layout.zones.map((z) => [z.id, z]))
    return selectedZone.zonesInFrontIds
      .map((id) => byId.get(id))
      .filter((z): z is ApiZoneLayout => z != null)
  }, [layout, selectedZone])

  const handleSeatClick = (seat: ApiSeatLayout) => {
    if (!selectedZone) return
    // Cart-context still works with the original ApiSeat shape, so we
    // construct one from the layout seat + its parent zone metadata.
    const apiSeat: ApiSeat = {
      id: seat.id,
      zoneId: selectedZone.id,
      zoneName: selectedZone.name,
      zoneType: selectedZone.type,
      price: selectedZone.price,
      rowLabel: seat.rowLabel,
      seatNumber: seat.seatNumber,
      status: seat.status,
      rowIndex: seat.rowIndex,
      colIndex: seat.colIndex,
      displayOrder: seat.displayOrder,
    }
    if (isInCart(seat.id)) removeItem(seat.id)
    else addItem(eventId, apiSeat)
  }

  const handleProceed = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to continue')
      router.push('/login')
      return
    }
    router.push('/checkout')
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        Loading...
      </div>
    )
  }
  if (!layout) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        Event not found
      </div>
    )
  }

  const cartItems = items.filter((item) => item.eventId === eventId)
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }
  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const isOnSale = layout.event.status === 'ON_SALE'

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href={`/events/${layout.event.id}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold">{layout.event.title}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> {formatDate(layout.event.startDate)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" /> {formatTime(layout.event.startDate)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {layout.venue.name}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {!isOnSale && (
          <div className="mb-4 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
            This event is currently <strong>{layout.event.status}</strong>. Tickets cannot be
            purchased right now.
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-border bg-background p-4 sm:p-6">
              {selectedZone ? (
                <SeatGrid
                  zone={selectedZone}
                  zonesInFrontOfStage={zonesInFront}
                  isInCart={isInCart}
                  onSeatClick={handleSeatClick}
                  onBackToMap={() => setSelectedZoneId(null)}
                />
              ) : (
                <VenueMap
                  layout={layout}
                  selectedZoneId={selectedZoneId}
                  onSelectZone={setSelectedZoneId}
                />
              )}
            </div>
          </div>

          <div>
            <div className="sticky top-24 rounded-xl border border-border bg-background p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Your Selection</h2>
                <Badge variant="secondary">
                  <Ticket className="mr-1 h-3 w-3" />
                  {cartItems.length} {cartItems.length === 1 ? 'ticket' : 'tickets'}
                </Badge>
              </div>

              {cartItems.length > 0 ? (
                <>
                  <ScrollArea className="mt-4 flex-1 overflow-auto" style={{ maxHeight: '240px' }}>
                    <div className="space-y-3">
                      {cartItems.map((item) => (
                        <div
                          key={item.seat.id}
                          className="flex items-center justify-between rounded-lg border border-border p-3"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="h-4 w-4 rounded-full"
                              style={{ backgroundColor: ZONE_TYPE_COLORS[item.seat.zoneType] }}
                            />
                            <div>
                              <p className="text-sm font-medium">{item.seat.zoneName}</p>
                              <p className="text-xs text-muted-foreground">
                                Row {item.seat.rowLabel}, Seat {item.seat.seatNumber}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">
                              ฿{Number(item.seat.price).toLocaleString()}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => removeItem(item.seat.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <Separator className="my-4" />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>฿{total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Service Fee (10%)</span>
                      <span>฿{(total * 0.1).toFixed(2)}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-primary">฿{(total * 1.1).toFixed(2)}</span>
                    </div>
                  </div>

                  <Button
                    className="mt-6 w-full gap-2"
                    size="lg"
                    disabled={!isOnSale}
                    onClick={handleProceed}
                  >
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                    <Ticket className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="mt-4 font-semibold">No tickets selected</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {selectedZone
                      ? 'Click on available seats to add them to your selection'
                      : 'Select a zone on the venue map to view its seats'}
                  </p>
                </div>
              )}

              <p className="mt-4 text-center text-xs text-muted-foreground">
                Tickets are held for 10 minutes once you proceed to checkout
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
