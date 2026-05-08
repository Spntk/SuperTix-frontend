/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, MoreHorizontal, Plus, Edit, Calendar, XCircle, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import api from '@/lib/axios'
import toast from 'react-hot-toast'

interface EventData {
  id: number
  venueId: number
  title: string
  description: string
  venueName: string
  startDate: string
  saleStartDate: string
  endDate: string
  status: string
}

interface VenueData {
  id: number
  name: string
  status: string
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventData[]>([])
  const [venues, setVenues] = useState<VenueData[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalType, setModalType] = useState<'create' | 'edit' | 'view' | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null)
  const [cancelTarget, setCancelTarget] = useState<EventData | null>(null)
  const [form, setForm] = useState({
    venueId: 0,
    title: '',
    description: '',
    startDate: '',
    saleStartDate: '',
    endDate: '',
    status: 'UPCOMING',
  })

  const fetchEvents = async () => {
    try {
      const res = await api.get('/event')
      setEvents(res.data)
    } catch {
      toast.error('Failed to load events')
    }
  }

  const fetchVenues = async () => {
    try {
      const res = await api.get('/venue')
      setVenues(res.data)
    } catch {
      toast.error('Failed to load venues')
    }
  }

  useEffect(() => {
    fetchEvents()
    fetchVenues()
  }, [])

  const handleCreate = async () => {
    try {
      await api.post('/event/create', form)
      toast.success('Create event successful')
      fetchEvents()
      setModalType(null)
    } catch {
      toast.error('An unexpected error occurred')
    }
  }

  const handleUpdate = async () => {
    if (!selectedEvent) return
    try {
      await api.put(`/event/update/${selectedEvent.id}`, form)
      toast.success('Update event successful')
      fetchEvents()
      setModalType(null)
    } catch {
      toast.error('An unexpected error occurred')
    }
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    try {
      await api.patch(`/event/cancel/${cancelTarget.id}`)
      toast.success('Event cancelled')
      fetchEvents()
      setCancelTarget(null)
    } catch {
      toast.error('An unexpected error occurred')
    }
  }

  const openCreate = () => {
    setForm({
      venueId: 0,
      title: '',
      description: '',
      startDate: '',
      saleStartDate: '',
      endDate: '',
      status: 'UPCOMING',
    })
    setSelectedEvent(null)
    setModalType('create')
  }

  const openEdit = (event: EventData) => {
    setForm({
      venueId: event.venueId,
      title: event.title,
      description: event.description || '',
      startDate: event.startDate,
      saleStartDate: event.saleStartDate,
      endDate: event.endDate,
      status: event.status,
    })
    setSelectedEvent(event)
    setModalType('edit')
  }

  const statusColors: Record<string, string> = {
    UPCOMING: 'bg-blue-100 text-blue-800',
    ON_SALE: 'bg-green-100 text-green-800',
    SOLD_OUT: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
    COMPLETED: 'bg-purple-100 text-purple-800',
  }

  const filteredEvents = events.filter((event) => {
    const matchesSearch = !search || event.title.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || event.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Events</h1>
          <p className="text-muted-foreground">Manage concerts, festivals, and other events</p>
        </div>
        <Button onClick={openCreate} className="cursor-pointer">
          <Plus className="mr-2 h-4 w-4" />
          Add Event
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-36 cursor-pointer">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem className="cursor-pointer" value="all">
              All Status
            </SelectItem>
            <SelectItem className="cursor-pointer" value="UPCOMING">
              Upcoming
            </SelectItem>
            <SelectItem className="cursor-pointer" value="ON_SALE">
              On Sale
            </SelectItem>
            <SelectItem className="cursor-pointer" value="SOLD_OUT">
              Sold Out
            </SelectItem>
            <SelectItem className="cursor-pointer" value="CANCELLED">
              Cancelled
            </SelectItem>
            <SelectItem className="cursor-pointer" value="COMPLETED">
              Completed
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Venue</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEvents.map((event) => (
              <TableRow key={event.id}>
                <TableCell>
                  <p className="font-medium">{event.title}</p>
                </TableCell>
                <TableCell>{event.venueName}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {new Date(event.startDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[event.status]}>{event.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="cursor-pointer">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="cursor-pointer" asChild>
                        <Link href={`/admin/events/${event.id}`}>
                          <Settings className="mr-2 h-4 w-4" />
                          Manage Zones & Seats
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer" onClick={() => openEdit(event)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Quick Edit
                      </DropdownMenuItem>
                      {event.status !== 'CANCELLED' && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive cursor-pointer"
                            onClick={() => setCancelTarget(event)}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Cancel Event
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 text-sm text-muted-foreground">
        <p>
          Showing {filteredEvents.length} of {events.length} events
        </p>
      </div>

      {/* Create / Edit Modal */}
      <Dialog open={!!modalType} onOpenChange={() => setModalType(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{modalType === 'create' ? 'Add Event' : 'Edit Event'}</DialogTitle>
            <DialogDescription aria-describedby={undefined} />
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Venue</Label>
              <Select
                value={String(form.venueId)}
                onValueChange={(v) => setForm((prev) => ({ ...prev, venueId: Number(v) }))}
              >
                <SelectTrigger className="mt-1 cursor-pointer">
                  <SelectValue placeholder="Select venue" />
                </SelectTrigger>
                <SelectContent>
                  {venues
                    .filter((v) => v.status === 'ACTIVE')
                    .map((v) => (
                      <SelectItem className="cursor-pointer" key={v.id} value={String(v.id)}>
                        {v.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Title</Label>
              <Input
                className="mt-1"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                className="mt-1"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Start Date</Label>
                <Input
                  className="mt-1"
                  type="datetime-local"
                  value={form.startDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>Sale Start</Label>
                <Input
                  className="mt-1"
                  type="datetime-local"
                  value={form.saleStartDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, saleStartDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>End Date</Label>
                <Input
                  className="mt-1"
                  type="datetime-local"
                  value={form.endDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>
            {modalType === 'edit' && (
              <div>
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm((prev) => ({ ...prev, status: v }))}
                >
                  <SelectTrigger className="mt-1 cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem className="cursor-pointer" value="UPCOMING">
                      Upcoming
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="ON_SALE">
                      On Sale
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="SOLD_OUT">
                      Sold Out
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="COMPLETED">
                      Completed
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <Button
              className="w-full cursor-pointer"
              onClick={modalType === 'create' ? handleCreate : handleUpdate}
            >
              {modalType === 'create' ? 'Create Event' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirm */}
      <Dialog open={!!cancelTarget} onOpenChange={() => setCancelTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Event</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel <strong>{cancelTarget?.title}</strong>? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              className="cursor-pointer"
              variant="outline"
              onClick={() => setCancelTarget(null)}
            >
              Keep Event
            </Button>
            <Button className="cursor-pointer" variant="destructive" onClick={handleCancel}>
              Cancel Event
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
