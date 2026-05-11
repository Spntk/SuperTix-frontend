/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Search,
  MoreHorizontal,
  Plus,
  Edit,
  Calendar,
  XCircle,
  Settings,
  MapPin,
  Clock,
  Upload,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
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
import axios from 'axios'
import { Textarea } from '@/components/ui/textarea'

interface EventData {
  id: number
  venueId: number
  title: string
  description: string
  imageUrl: string
  imageFileId: string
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

const statusColors: Record<string, string> = {
  UPCOMING: 'bg-blue-100 text-blue-800',
  ON_SALE: 'bg-green-100 text-green-800',
  SOLD_OUT: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
  COMPLETED: 'bg-purple-100 text-purple-800',
}

const statusGradients: Record<string, string> = {
  UPCOMING: 'from-blue-400/60 to-blue-600/60',
  ON_SALE: 'from-green-400/60 to-green-600/60',
  SOLD_OUT: 'from-red-400/60 to-red-600/60',
  CANCELLED: 'from-gray-400/60 to-gray-600/60',
  COMPLETED: 'from-purple-400/60 to-purple-600/60',
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventData[]>([])
  const [venues, setVenues] = useState<VenueData[]>([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalType, setModalType] = useState<'create' | 'edit' | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null)
  const [cancelTarget, setCancelTarget] = useState<EventData | null>(null)
  const [form, setForm] = useState({
    venueId: 0,
    title: '',
    description: '',
    imageUrl: '',
    imageFileId: '',
    startDate: '',
    saleStartDate: '',
    endDate: '',
    status: 'UPCOMING',
  })

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const fetchEvents = async () => {
    try {
      const res = await api.get('/event')
      setEvents(res.data)
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          toast.error(error.response.data?.message || 'Something went wrong')
        } else if (error.request) {
          toast.error('Cannot connect to server')
        } else {
          toast.error('Something went wrong')
        }
      } else {
        toast.error('An unexpected error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const fetchVenues = async () => {
    try {
      const res = await api.get('/venue')
      setVenues(res.data)
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          toast.error(error.response.data?.message || 'Something went wrong')
        } else if (error.request) {
          toast.error('Cannot connect to server')
        } else {
          toast.error('Something went wrong')
        }
      } else {
        toast.error('An unexpected error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
    fetchVenues()
  }, [])

  const handleCreate = async () => {
    try {
      let imageUrl = form.imageUrl
      let imageFileId = form.imageFileId
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        const res = await api.post('/upload/event', formData)
        imageUrl = res.data.url
        imageFileId = res.data.fileId
      }
      await api.post('/event/create', { ...form, imageUrl, imageFileId })
      toast.success('Create event successful')
      fetchEvents()
      setModalType(null)
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          toast.error(error.response.data?.message || 'Something went wrong')
        } else if (error.request) {
          toast.error('Cannot connect to server')
        } else {
          toast.error('Something went wrong')
        }
      } else {
        toast.error('An unexpected error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async () => {
    if (!selectedEvent) return
    try {
      let imageUrl = form.imageUrl
      let imageFileId = form.imageFileId
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        const res = await api.post('/upload/event', formData)
        imageUrl = res.data.url
        imageFileId = res.data.fileId
      }
      await api.put(`/event/update/${selectedEvent.id}`, { ...form, imageUrl, imageFileId })
      toast.success('Update event successful')
      fetchEvents()
      setModalType(null)
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          toast.error(error.response.data?.message || 'Something went wrong')
        } else if (error.request) {
          toast.error('Cannot connect to server')
        } else {
          toast.error('Something went wrong')
        }
      } else {
        toast.error('An unexpected error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    try {
      await api.patch(`/event/cancel/${cancelTarget.id}`)
      toast.success('Event cancelled')
      fetchEvents()
      setCancelTarget(null)
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          toast.error(error.response.data?.message || 'Something went wrong')
        } else if (error.request) {
          toast.error('Cannot connect to server')
        } else {
          toast.error('Something went wrong')
        }
      } else {
        toast.error('An unexpected error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const openCreate = () => {
    setForm({
      venueId: 0,
      title: '',
      description: '',
      imageUrl: '',
      imageFileId: '',
      startDate: '',
      saleStartDate: '',
      endDate: '',
      status: 'UPCOMING',
    })
    setSelectedEvent(null)
    setSelectedFile(null)
    setPreviewImage(null)
    setModalType('create')
  }

  const openEdit = (event: EventData) => {
    setForm({
      venueId: event.venueId,
      title: event.title,
      description: event.description || '',
      imageUrl: event.imageUrl,
      imageFileId: event.imageFileId,
      startDate: event.startDate,
      saleStartDate: event.saleStartDate,
      endDate: event.endDate,
      status: event.status,
    })
    setSelectedEvent(event)
    setSelectedFile(null)
    setPreviewImage(event.imageUrl || null)
    setModalType('edit')
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setPreviewImage(reader.result as string)
    reader.readAsDataURL(file)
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

      {/* Events Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="overflow-hidden py-0 gap-0">
            <div className="relative aspect-video">
              {event.imageUrl ? (
                <img
                  src={event.imageUrl}
                  alt={event.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${statusGradients[event.status] ?? 'from-primary/20 to-primary/5'}`}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-0 p-4 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <Badge className={statusColors[event.status]}>{event.status}</Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 cursor-pointer bg-black/20 hover:bg-black/40"
                      >
                        <MoreHorizontal className="h-4 w-4 text-white" />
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
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white drop-shadow line-clamp-1">
                    {event.title}
                  </h3>
                  <p className="text-sm text-white/80 drop-shadow line-clamp-1">
                    {event.description}
                  </p>
                </div>
              </div>
            </div>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="truncate">{event.venueName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>
                  {new Date(event.startDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-4 w-4 shrink-0" />
                <span>
                  Sale starts:{' '}
                  {new Date(event.saleStartDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <Loader2 className="mx-auto h-8 w-8 text-muted-foreground animate-spin" />
          <span>Loading events...</span>
        </div>
      ) : (
        filteredEvents.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-16 text-center">
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No events found</h3>
          </div>
        )
      )}

      <div className="mt-4 text-sm text-muted-foreground">
        Showing {filteredEvents.length} of {events.length} events
      </div>

      {/* Create / Edit Modal */}
      <Dialog
        open={!!modalType}
        onOpenChange={() => {
          setModalType(null)
          setPreviewImage(null)
          setSelectedFile(null)
        }}
      >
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
              <Textarea
                className="mt-1"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Upload Image</Label>
              {previewImage ? (
                <>
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <img
                      src={previewImage}
                      alt="Event preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full cursor-pointer"
                    onClick={() => {
                      setPreviewImage(null)
                      setSelectedFile(null)
                    }}
                  >
                    Remove Image
                  </Button>
                </>
              ) : (
                <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors">
                  <input
                    key={modalType}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="event-image-upload"
                  />
                  <label htmlFor="event-image-upload" className="cursor-pointer block">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB</p>
                  </label>
                </div>
              )}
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
