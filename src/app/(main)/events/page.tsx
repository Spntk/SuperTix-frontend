'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Search, Calendar, MapPin } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import api from '@/lib/axios'
import toast from 'react-hot-toast'

interface EvnetData {
  id: number
  venueId: number
  title: string
  description: string
  imageUrl: string
  venueName: string
  startDate: string
  saleStartDate: string
  endDate: string
  status: EventStatus
}

type EventStatus = 'UPCOMING' | 'ON_SALE' | 'SOLD_OUT' | 'CANCELLED' | 'COMPLETED'

const statusColors: Record<string, string> = {
  UPCOMING: 'bg-blue-500 text-white',
  ON_SALE: 'bg-green-500 text-white',
  SOLD_OUT: 'bg-red-500 text-white',
  CANCELLED: 'bg-gray-500 text-white',
  COMPLETED: 'bg-purple-500 text-white',
}

export default function EventsPage() {
  const [events, setEvents] = useState<EvnetData[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/event')
      .then((res) => setEvents(res.data))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return events
      .filter((e) => statusFilter === 'all' || e.status === statusFilter)
      .filter((e) => !search || e.title.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
  }, [events, search, statusFilter])

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })

  return (
    <div className="min-h-screen">
      <section className="border-b border-border bg-muted/30 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Events</h1>
          <p className="mt-2 text-muted-foreground">
            Discover upcoming concerts, festivals, and live performances
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44 cursor-pointer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer">
                All Status
              </SelectItem>
              <SelectItem value="ON_SALE" className="cursor-pointer">
                On Sale
              </SelectItem>
              <SelectItem value="UPCOMING" className="cursor-pointer">
                Upcoming
              </SelectItem>
              <SelectItem value="SOLD_OUT" className="cursor-pointer">
                Sold Out
              </SelectItem>
              <SelectItem value="COMPLETED" className="cursor-pointer">
                Completed
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="mb-4 text-sm text-muted-foreground">
          Showing {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
        </p>

        {loading ? (
          <p className="text-center text-muted-foreground py-12">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16">
            <Calendar className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No events found</h3>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((event) => (
              <Link key={event.id} href={`/events/${event.id}`} className="group block">
                <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 gap-0 py-0">
                  <div className="relative aspect-video overflow-hidden">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-primary/20 to-muted flex items-center justify-center">
                        <span className="text-3xl font-bold opacity-30 px-4 text-center">
                          {event.title}
                        </span>
                      </div>
                    )}
                    {/* overlay กันตัวหนังสือหายถ้ารูปสว่าง */}
                    {event.imageUrl && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    )}
                    <Badge className={`absolute left-3 top-3 ${statusColors[event.status]}`}>
                      {event.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-lg font-bold tracking-tight group-hover:text-primary line-clamp-1">
                      {event.title}
                    </h3>
                    {event.description && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {event.description}
                      </p>
                    )}
                    <div className="mt-3 flex flex-col gap-1.5 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" /> {formatDate(event.startDate)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" /> {event.venueName}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-end border-t pt-3">
                      <Button size="sm" variant="ghost" className="cursor-pointer">
                        View Tickets
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
