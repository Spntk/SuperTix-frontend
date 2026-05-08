/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect, use, useCallback } from 'react'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  Calendar,
  Edit,
  Grid3X3,
  MapPin,
  Plus,
  Save,
  Trash,
  Armchair,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import api from '@/lib/axios'

interface EventDetail {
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

interface ZoneData {
  id: number
  eventId: number
  name: string
  price: number
  type: string
  status: string
  capacity: number
}

interface SeatData {
  id: number
  zoneId: number
  zoneName: string
  zoneType: string
  price: number
  rowLabel: string
  seatNumber: number
  status: string
}

const statusColors: Record<string, string> = {
  UPCOMING: 'bg-blue-100 text-blue-800',
  ON_SALE: 'bg-green-100 text-green-800',
  SOLD_OUT: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
  COMPLETED: 'bg-purple-100 text-purple-800',
}

const seatStatusColors: Record<string, string> = {
  AVAILABLE: 'bg-green-100 text-green-800',
  LOCKED: 'bg-yellow-100 text-yellow-800',
  BOOKED: 'bg-red-100 text-red-800',
}

function showAxiosError(error: unknown, fallback = 'Something went wrong') {
  if (axios.isAxiosError(error)) {
    if (error.response) toast.error(error.response.data?.message || fallback)
    else if (error.request) toast.error('Cannot connect to server')
    else toast.error(fallback)
  } else {
    toast.error(fallback)
  }
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function AdminEventDetailPage({ params }: PageProps) {
  const { id } = use(params)
  const eventId = Number(id)

  const [event, setEvent] = useState<EventDetail | null>(null)
  const [venues, setVenues] = useState<VenueData[]>([])
  const [zones, setZones] = useState<ZoneData[]>([])
  const [seats, setSeats] = useState<SeatData[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('info')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  // Info form
  const [infoForm, setInfoForm] = useState({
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

  // Zone modals
  const [zoneModal, setZoneModal] = useState<'create' | 'edit' | null>(null)
  const [zoneForm, setZoneForm] = useState({
    name: '',
    price: 0,
    type: 'STANDARD',
    capacity: 0,
    status: 'AVAILABLE',
  })
  const [selectedZone, setSelectedZone] = useState<ZoneData | null>(null)
  const [deleteZone, setDeleteZone] = useState<ZoneData | null>(null)

  // Seat modals
  const [seatZoneFilter, setSeatZoneFilter] = useState<number | null>(null)
  const [seatModal, setSeatModal] = useState<'create' | null>(null)
  const [seatForm, setSeatForm] = useState({ zoneId: 0, rowLabel: '', totalSeats: 1 })
  const [deleteSeat, setDeleteSeat] = useState<SeatData | null>(null)
  const [deleteZoneSeats, setDeleteZoneSeats] = useState<ZoneData | null>(null)

  const fetchEvent = useCallback(async () => {
    try {
      const res = await api.get(`/event/${eventId}`)
      setEvent(res.data)
      setInfoForm({
        venueId: res.data.venueId,
        title: res.data.title,
        description: res.data.description || '',
        imageUrl: res.data.imageUrl || '',
        imageFileId: res.data.imageFileId || '',
        startDate: res.data.startDate,
        saleStartDate: res.data.saleStartDate,
        endDate: res.data.endDate,
        status: res.data.status,
      })
      setPreviewImage(res.data.imageUrl || null)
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
      setLoading(false)
    }
  }, [eventId])

  const fetchVenues = useCallback(async () => {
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
      setLoading(false)
    }
  }, [])

  const fetchZones = useCallback(async () => {
    try {
      const res = await api.get(`/zone/event/${eventId}`)
      setZones(res.data)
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
      setLoading(false)
    }
  }, [eventId])

  const fetchSeats = useCallback(async () => {
    try {
      const res = await api.get(`/seat/event/${eventId}`)
      setSeats(res.data)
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
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    Promise.all([fetchEvent(), fetchVenues(), fetchZones(), fetchSeats()]).finally(() =>
      setLoading(false)
    )
  }, [fetchEvent, fetchVenues, fetchZones, fetchSeats])

  // Info handlers
  const handleSaveInfo = async () => {
    try {
      let imageUrl = infoForm.imageUrl
      let imageFileId = infoForm.imageFileId
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        const res = await api.post('/upload/event', formData)
        imageUrl = res.data.url
        imageFileId = res.data.fileId
      }
      await api.put(`/event/update/${eventId}`, { ...infoForm, imageUrl, imageFileId })
      toast.success('Event updated')
      setSelectedFile(null)
      fetchEvent()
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
      setLoading(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setPreviewImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  // Zone handlers
  const openCreateZone = () => {
    setZoneForm({ name: '', price: 0, type: 'STANDARD', capacity: 0, status: 'AVAILABLE' })
    setSelectedZone(null)
    setZoneModal('create')
  }
  const openEditZone = (z: ZoneData) => {
    setZoneForm({
      name: z.name,
      price: z.price,
      type: z.type,
      capacity: z.capacity,
      status: z.status,
    })
    setSelectedZone(z)
    setZoneModal('edit')
  }
  const handleZoneSubmit = async () => {
    try {
      if (zoneModal === 'create') {
        await api.post('/zone/create', { eventId, ...zoneForm })
        toast.success('Zone created')
      } else if (selectedZone) {
        await api.put(`/zone/update/${selectedZone.id}`, zoneForm)
        toast.success('Zone updated')
      }
      setZoneModal(null)
      fetchZones()
      fetchSeats()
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
      setLoading(false)
    }
  }
  const handleDeleteZone = async () => {
    if (!deleteZone) return
    try {
      await api.delete(`/zone/delete/${deleteZone.id}`)
      toast.success('Zone deleted')
      setDeleteZone(null)
      fetchZones()
      fetchSeats()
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
      setLoading(false)
    }
  }

  // Seat handlers
  const openCreateSeats = (zoneId?: number) => {
    setSeatForm({ zoneId: zoneId ?? zones[0]?.id ?? 0, rowLabel: '', totalSeats: 1 })
    setSeatModal('create')
  }
  const handleCreateSeats = async () => {
    try {
      await api.post('/seat/create', seatForm)
      toast.success('Seats created')
      setSeatModal(null)
      fetchSeats()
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
      setLoading(false)
    }
  }
  const handleDeleteSeat = async () => {
    if (!deleteSeat) return
    try {
      await api.delete(`/seat/delete/${deleteSeat.id}`)
      toast.success('Seat deleted')
      setDeleteSeat(null)
      fetchSeats()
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
      setLoading(false)
    }
  }
  const handleClearZoneSeats = async () => {
    if (!deleteZoneSeats) return
    try {
      await api.delete(`/seat/zone/${deleteZoneSeats.id}`)
      toast.success('All seats cleared')
      setDeleteZoneSeats(null)
      fetchSeats()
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
      setLoading(false)
    }
  }

  // Group seats by zone
  const seatsByZone = seats.reduce(
    (acc, s) => {
      if (!acc[s.zoneId]) acc[s.zoneId] = []
      acc[s.zoneId].push(s)
      return acc
    },
    {} as Record<number, SeatData[]>
  )

  const visibleZones = seatZoneFilter ? zones.filter((z) => z.id === seatZoneFilter) : zones

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>
  }
  if (!event) {
    return <div className="p-8 text-center text-muted-foreground">Event not found</div>
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin/events">
          <Button variant="ghost" size="icon" className="cursor-pointer">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{event.title}</h1>
            <Badge className={statusColors[event.status]}>{event.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {event.venueName}
            <span className="mx-1">•</span>
            <Calendar className="h-3 w-3" />
            {new Date(event.startDate).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="info" className="cursor-pointer">
            <Edit className="h-4 w-4" /> Info
          </TabsTrigger>
          <TabsTrigger value="zones" className="cursor-pointer">
            <Grid3X3 className="h-4 w-4" /> Zones ({zones.length})
          </TabsTrigger>
          <TabsTrigger value="seats" className="cursor-pointer">
            <Armchair className="h-4 w-4" /> Seats ({seats.length})
          </TabsTrigger>
        </TabsList>

        {/* INFO TAB */}
        <TabsContent value="info">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Event Information</CardTitle>
              <CardDescription>Update event details and status.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Venue</Label>
                <Select
                  value={String(infoForm.venueId)}
                  onValueChange={(v) => setInfoForm((p) => ({ ...p, venueId: Number(v) }))}
                >
                  <SelectTrigger className="mt-1 cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {venues
                      .filter((v) => v.status === 'ACTIVE')
                      .map((v) => (
                        <SelectItem key={v.id} value={String(v.id)} className="cursor-pointer">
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
                  value={infoForm.title}
                  onChange={(e) => setInfoForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div>
                <Label>Description</Label>
                <Input
                  className="mt-1"
                  value={infoForm.description}
                  onChange={(e) => setInfoForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Event Image</Label>
                {previewImage ? (
                  <>
                    <div className="aspect-video rounded-lg overflow-hidden">
                      <img src={previewImage} alt="Event" className="w-full h-full object-cover" />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full cursor-pointer"
                      onClick={() => {
                        setPreviewImage(null)
                        setSelectedFile(null)
                        setInfoForm((p) => ({ ...p, imageUrl: '', imageFileId: '' }))
                      }}
                    >
                      Remove Image
                    </Button>
                  </>
                ) : (
                  <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="event-detail-image"
                    />
                    <label htmlFor="event-detail-image" className="cursor-pointer block">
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
                    value={infoForm.startDate}
                    onChange={(e) => setInfoForm((p) => ({ ...p, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Sale Start</Label>
                  <Input
                    className="mt-1"
                    type="datetime-local"
                    value={infoForm.saleStartDate}
                    onChange={(e) => setInfoForm((p) => ({ ...p, saleStartDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>End Date</Label>
                  <Input
                    className="mt-1"
                    type="datetime-local"
                    value={infoForm.endDate}
                    onChange={(e) => setInfoForm((p) => ({ ...p, endDate: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={infoForm.status}
                  onValueChange={(v) => setInfoForm((p) => ({ ...p, status: v }))}
                >
                  <SelectTrigger className="mt-1 cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPCOMING" className="cursor-pointer">
                      Upcoming
                    </SelectItem>
                    <SelectItem value="ON_SALE" className="cursor-pointer">
                      On Sale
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
              <Button onClick={handleSaveInfo} className="cursor-pointer">
                <Save className="h-4 w-4" /> Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ZONES TAB */}
        <TabsContent value="zones">
          <div className="mb-4 flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              Total capacity: {zones.reduce((sum, z) => sum + z.capacity, 0).toLocaleString()} seats
            </p>
            <Button onClick={openCreateZone} className="cursor-pointer">
              <Plus className="h-4 w-4" /> Add Zone
            </Button>
          </div>
          {zones.length === 0 ? (
            <div className="rounded-xl border border-dashed py-16 text-center">
              <Grid3X3 className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 font-semibold">No zones yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a zone to start adding seats.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {zones.map((z) => {
                const seatCount = seatsByZone[z.id]?.length ?? 0
                return (
                  <Card key={z.id}>
                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                      <div>
                        <CardTitle className="text-base">{z.name}</CardTitle>
                        <CardDescription>{z.type}</CardDescription>
                      </div>
                      <Badge variant="outline">{z.status}</Badge>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Price</span>
                        <span className="font-bold text-primary">฿ {z.price}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Capacity</span>
                        <span>{z.capacity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Seats created</span>
                        <span>
                          {seatCount} / {z.capacity}
                        </span>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 cursor-pointer"
                          onClick={() => openEditZone(z)}
                        >
                          <Edit className="h-3 w-3" /> Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="cursor-pointer text-destructive"
                          onClick={() => setDeleteZone(z)}
                        >
                          <Trash className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* SEATS TAB */}
        <TabsContent value="seats">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Select
              value={seatZoneFilter ? String(seatZoneFilter) : 'all'}
              onValueChange={(v) => setSeatZoneFilter(v === 'all' ? null : Number(v))}
            >
              <SelectTrigger className="w-full sm:w-64 cursor-pointer">
                <SelectValue placeholder="Filter by zone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="cursor-pointer">
                  All Zones
                </SelectItem>
                {zones.map((z) => (
                  <SelectItem key={z.id} value={String(z.id)} className="cursor-pointer">
                    {z.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={() => openCreateSeats(seatZoneFilter ?? undefined)}
              disabled={zones.length === 0}
              className="cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Seats
            </Button>
          </div>

          {zones.length === 0 ? (
            <div className="rounded-xl border border-dashed py-16 text-center">
              <Armchair className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 font-semibold">Create a zone first</h3>
              <p className="mt-1 text-sm text-muted-foreground">Seats belong to a zone.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {visibleZones.map((z) => {
                const zoneSeats = seatsByZone[z.id] ?? []
                // Group by row
                const byRow = zoneSeats.reduce(
                  (acc, s) => {
                    if (!acc[s.rowLabel]) acc[s.rowLabel] = []
                    acc[s.rowLabel].push(s)
                    return acc
                  },
                  {} as Record<string, SeatData[]>
                )
                const sortedRows = Object.keys(byRow).sort()
                return (
                  <Card key={z.id}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Grid3X3 className="h-4 w-4 text-primary" /> {z.name}
                          <Badge variant="outline">{z.type}</Badge>
                        </CardTitle>
                        <CardDescription>
                          {zoneSeats.length} / {z.capacity} seats
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="cursor-pointer"
                          onClick={() => openCreateSeats(z.id)}
                        >
                          <Plus className="h-3 w-3" /> Add
                        </Button>
                        {zoneSeats.length > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="cursor-pointer text-destructive"
                            onClick={() => setDeleteZoneSeats(z)}
                          >
                            <Trash className="h-3 w-3" /> Clear
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {zoneSeats.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                          No seats yet
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {sortedRows.map((row) => (
                            <div key={row} className="flex flex-wrap items-center gap-2">
                              <span className="w-12 text-sm font-mono font-semibold text-muted-foreground">
                                Row {row}
                              </span>
                              {byRow[row]
                                .sort((a, b) => a.seatNumber - b.seatNumber)
                                .map((s) => (
                                  <button
                                    key={s.id}
                                    onClick={() => setDeleteSeat(s)}
                                    title={`${s.rowLabel}${s.seatNumber} - ${s.status} (click to delete)`}
                                    className={`h-7 w-7 rounded text-xs font-mono cursor-pointer hover:opacity-80 transition-opacity ${seatStatusColors[s.status] || 'bg-muted'}`}
                                  >
                                    {s.seatNumber}
                                  </button>
                                ))}
                            </div>
                          ))}
                          <div className="mt-4 flex flex-wrap gap-3 border-t pt-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <span className="h-3 w-3 rounded bg-green-100 border" />
                              Available
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="h-3 w-3 rounded bg-yellow-100 border" />
                              Locked
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="h-3 w-3 rounded bg-red-100 border" />
                              Booked
                            </span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Zone Create/Edit Dialog */}
      <Dialog open={!!zoneModal} onOpenChange={() => setZoneModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{zoneModal === 'create' ? 'Add Zone' : 'Edit Zone'}</DialogTitle>
            <DialogDescription aria-describedby={undefined} />
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                className="mt-1"
                value={zoneForm.name}
                onChange={(e) => setZoneForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Price</Label>
                <Input
                  className="mt-1"
                  type="number"
                  value={zoneForm.price}
                  onChange={(e) => setZoneForm((p) => ({ ...p, price: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label>Capacity</Label>
                <Input
                  className="mt-1"
                  type="number"
                  value={zoneForm.capacity}
                  onChange={(e) => setZoneForm((p) => ({ ...p, capacity: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <Select
                  value={zoneForm.type}
                  onValueChange={(v) => setZoneForm((p) => ({ ...p, type: v }))}
                >
                  <SelectTrigger className="mt-1 cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VIP" className="cursor-pointer">
                      VIP
                    </SelectItem>
                    <SelectItem value="PREMIUM" className="cursor-pointer">
                      Premium
                    </SelectItem>
                    <SelectItem value="STANDARD" className="cursor-pointer">
                      Standard
                    </SelectItem>
                    <SelectItem value="ECONOMY" className="cursor-pointer">
                      Economy
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {zoneModal === 'edit' && (
                <div>
                  <Label>Status</Label>
                  <Select
                    value={zoneForm.status}
                    onValueChange={(v) => setZoneForm((p) => ({ ...p, status: v }))}
                  >
                    <SelectTrigger className="mt-1 cursor-pointer">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AVAILABLE" className="cursor-pointer">
                        Available
                      </SelectItem>
                      <SelectItem value="SOLD_OUT" className="cursor-pointer">
                        Sold Out
                      </SelectItem>
                      <SelectItem value="CANCELLED" className="cursor-pointer">
                        Cancelled
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <Button className="w-full cursor-pointer" onClick={handleZoneSubmit}>
              {zoneModal === 'create' ? 'Create Zone' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Zone Delete Confirm */}
      <Dialog open={!!deleteZone} onOpenChange={() => setDeleteZone(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Zone</DialogTitle>
            <DialogDescription>
              Delete <strong>{deleteZone?.name}</strong> and all its seats? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => setDeleteZone(null)}
            >
              Cancel
            </Button>
            <Button variant="destructive" className="cursor-pointer" onClick={handleDeleteZone}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Seat Create Dialog */}
      <Dialog open={!!seatModal} onOpenChange={() => setSeatModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Seats</DialogTitle>
            <DialogDescription>
              Create a row of seats numbered 1 to N within a zone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Zone</Label>
              <Select
                value={String(seatForm.zoneId)}
                onValueChange={(v) => setSeatForm((p) => ({ ...p, zoneId: Number(v) }))}
              >
                <SelectTrigger className="mt-1 cursor-pointer">
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((z) => (
                    <SelectItem key={z.id} value={String(z.id)} className="cursor-pointer">
                      {z.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Row Label</Label>
                <Input
                  className="mt-1"
                  placeholder="A"
                  value={seatForm.rowLabel}
                  onChange={(e) => setSeatForm((p) => ({ ...p, rowLabel: e.target.value }))}
                />
              </div>
              <div>
                <Label>Total Seats</Label>
                <Input
                  className="mt-1"
                  type="number"
                  min={1}
                  value={seatForm.totalSeats}
                  onChange={(e) =>
                    setSeatForm((p) => ({ ...p, totalSeats: Number(e.target.value) }))
                  }
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Will create seats {seatForm.rowLabel || '?'}1 to {seatForm.rowLabel || '?'}
              {seatForm.totalSeats}
            </p>
            <Button
              className="w-full cursor-pointer"
              onClick={handleCreateSeats}
              disabled={!seatForm.zoneId || !seatForm.rowLabel || seatForm.totalSeats < 1}
            >
              Create Seats
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Seat Delete */}
      <Dialog open={!!deleteSeat} onOpenChange={() => setDeleteSeat(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Seat</DialogTitle>
            <DialogDescription>
              Delete seat{' '}
              <strong>
                {deleteSeat?.rowLabel}
                {deleteSeat?.seatNumber}
              </strong>{' '}
              from {deleteSeat?.zoneName}?
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => setDeleteSeat(null)}
            >
              Cancel
            </Button>
            <Button variant="destructive" className="cursor-pointer" onClick={handleDeleteSeat}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Clear all seats in zone */}
      <Dialog open={!!deleteZoneSeats} onOpenChange={() => setDeleteZoneSeats(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear All Seats</DialogTitle>
            <DialogDescription>
              Delete <strong>all seats</strong> in <strong>{deleteZoneSeats?.name}</strong>? This
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => setDeleteZoneSeats(null)}
            >
              Cancel
            </Button>
            <Button variant="destructive" className="cursor-pointer" onClick={handleClearZoneSeats}>
              Clear All
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
