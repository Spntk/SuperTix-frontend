/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { use, useEffect, useState, useCallback } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Calendar, Clock, MapPin, Share2, Heart, ArrowRight, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import api from '@/lib/axios'
import { ZONE_TYPE_COLORS } from '@/lib/types'

export interface EventDetailData {
  id: number
  venueId: number
  title: string
  description: string
  imageUrl: string
  venueName: string
  venueAddress: string
  startDate: string
  saleStartDate: string
  endDate: string
  status: EventStatus
}

export interface ZoneData {
  id: number
  eventId: number
  name: string
  price: number
  type: ZoneType
  status: ZoneStatus
  capacity: number
}

export type ZoneType = 'VIP' | 'PREMIUM' | 'STANDARD' | 'ECONOMY'
export type ZoneStatus = 'AVAILABLE' | 'SOLD_OUT' | 'CANCELLED'
export type EventStatus = 'UPCOMING' | 'ON_SALE' | 'SOLD_OUT' | 'CANCELLED' | 'COMPLETED'

interface EventPageProps {
  params: Promise<{ id: string }>
}

const statusColors: Record<string, string> = {
  UPCOMING: 'bg-blue-500 text-white',
  ON_SALE: 'bg-green-500 text-white',
  SOLD_OUT: 'bg-red-500 text-white',
  CANCELLED: 'bg-gray-500 text-white',
  COMPLETED: 'bg-purple-500 text-white',
}

export default function EventPage({ params }: EventPageProps) {
  const { id } = use(params)
  const eventId = Number(id)

  const [event, setEvent] = useState<EventDetailData | null>(null)
  const [zones, setZones] = useState<ZoneData[]>([])
  const [loading, setLoading] = useState(true)
  const [notFoundFlag, setNotFoundFlag] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [eRes, zRes] = await Promise.all([
        api.get(`/event/${eventId}`),
        api.get(`/zone/event/${eventId}`),
      ])
      setEvent(eRes.data)
      setZones(zRes.data)
    } catch {
      setNotFoundFlag(true)
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        Loading...
      </div>
    )
  }
  if (notFoundFlag || !event) {
    notFound()
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }
  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const minPrice = zones.length ? Math.min(...zones.map((z) => Number(z.price))) : 0

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-foreground text-background">
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-24"></div>
        {event.imageUrl ? (
          <>
            <img
              src={event.imageUrl}
              alt={event.title}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/40" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-foreground to-foreground" />
        )}
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
            <div>
              <Badge className={statusColors[event.status]}>{event.status.replace('_', ' ')}</Badge>
              <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                {event.title}
              </h1>

              <div className="mt-8 flex flex-wrap gap-6 text-background/70">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <span>{formatDate(event.startDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <span>{formatTime(event.startDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span>{event.venueName}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 lg:items-end">
              {minPrice > 0 && (
                <div className="text-right">
                  <span className="text-sm text-background/70">Tickets from</span>
                  <p className="text-4xl font-bold text-primary">฿{minPrice.toLocaleString()}</p>
                </div>
              )}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                >
                  <Heart className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                >
                  <Share2 className="h-5 w-5" />
                </Button>
                <Link href={`/events/${event.id}/tickets`}>
                  <Button size="lg" className="gap-2" disabled={event.status !== 'ON_SALE'}>
                    {event.status === 'ON_SALE' ? 'Get Tickets' : event.status}{' '}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold">About This Event</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {event.description || 'No description available.'}
            </p>

            <Separator className="my-8" />

            <h2 className="text-2xl font-bold">Venue</h2>
            <div className="mt-4 rounded-xl border border-border bg-card p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span className="font-semibold text-foreground">{event.venueName}</span>
              </div>
              {event.venueAddress && (
                <p className="text-sm text-muted-foreground pl-7 leading-relaxed">
                  {event.venueAddress}
                </p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="sticky top-24 rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold">Ticket Pricing</h3>
              <div className="mt-4 space-y-3">
                {zones.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No zones configured yet.</p>
                ) : (
                  zones.map((zone) => (
                    <div
                      key={zone.id}
                      className="flex items-center justify-between rounded-lg border border-border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: ZONE_TYPE_COLORS[zone.type] }}
                        />
                        <div>
                          <p className="font-medium">{zone.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {zone.type} • {zone.capacity} seats
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold">฿{Number(zone.price).toLocaleString()}</span>
                    </div>
                  ))
                )}
              </div>

              <Separator className="my-6" />

              <Link href={`/events/${event.id}/tickets`} className="block">
                <Button className="w-full gap-2" size="lg" disabled={event.status !== 'ON_SALE'}>
                  <Ticket className="h-4 w-4" /> Select Seats <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <p className="mt-4 text-center text-xs text-muted-foreground">
                Secure checkout. E-tickets delivered instantly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
