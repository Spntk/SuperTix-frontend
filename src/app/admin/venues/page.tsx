/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect } from 'react'
import {
  Search,
  MoreHorizontal,
  Plus,
  Edit,
  Trash,
  MapPin,
  Users,
  Loader2,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import api from '@/lib/axios'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import toast from 'react-hot-toast'
import axios from 'axios'
import { Textarea } from '@/components/ui/textarea'

interface VenueData {
  id: number
  name: string
  address: string
  capacity: number
  status: string
  imageUrl: string
  imageFileId: string
  createdAt: string
  layoutWidth?: number | null
  layoutHeight?: number | null
  mapImageUrl?: string | null
}

export default function AdminVenuesPage() {
  const [venues, setVenues] = useState<VenueData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalType, setModalType] = useState<'create' | 'edit' | null>(null)
  const [selectedVenue, setSelectedVenue] = useState<VenueData | null>(null)
  const [form, setForm] = useState({
    name: '',
    capacity: 0,
    status: 'ACTIVE',
    imageUrl: '',
    imageFileId: '',
    address: '',
    // Layout canvas + optional venue map background — drives the venue map on the booking page
    layoutWidth: 1000,
    layoutHeight: 700,
    mapImageUrl: '',
  })
  const [deleteTarget, setDeleteTarget] = useState<VenueData | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)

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
    fetchVenues()
  }, [])

  const handleCreate = async () => {
    try {
      let imageUrl = form.imageUrl
      let imageFileId = form.imageFileId
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        const res = await api.post('/upload/venue', formData)
        imageUrl = res.data.url
        imageFileId = res.data.fileId
      }
      await api.post('/venue/create', { ...form, imageUrl, imageFileId })
      fetchVenues()
      setModalType(null)
      toast.success('Create venue successful')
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
    if (!selectedVenue) return
    try {
      let imageUrl = form.imageUrl
      let imageFileId = form.imageFileId
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        const res = await api.post('/upload/venue', formData)
        imageUrl = res.data.url
        imageFileId = res.data.fileId
      }
      await api.put(`/venue/update/${selectedVenue.id}`, { ...form, imageUrl, imageFileId })
      fetchVenues()
      setModalType(null)
      toast.success('Update venue successful')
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
      name: '',
      capacity: 0,
      status: 'ACTIVE',
      imageUrl: '',
      imageFileId: '',
      address: '',
      layoutWidth: 1000,
      layoutHeight: 700,
      mapImageUrl: '',
    })
    setSelectedVenue(null)
    setSelectedFile(null)
    setPreviewImage(null)
    setModalType('create')
  }

  const openEdit = (venue: VenueData) => {
    setForm({
      name: venue.name,
      capacity: venue.capacity,
      status: venue.status,
      imageUrl: venue.imageUrl,
      imageFileId: venue.imageFileId,
      address: venue.address,
      layoutWidth: venue.layoutWidth ?? 1000,
      layoutHeight: venue.layoutHeight ?? 700,
      mapImageUrl: venue.mapImageUrl ?? '',
    })
    setSelectedVenue(venue)
    setSelectedFile(null)
    setPreviewImage(venue.imageUrl || null)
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

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await api.delete(`/venue/delete/${deleteTarget.id}`)
      fetchVenues()
      setDeleteTarget(null)
      toast.success('Delete venue successful')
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

  const filteredVenues = venues.filter(
    (venue) => !search || venue.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Venues</h1>
          <p className="text-muted-foreground">Manage venue locations and configurations</p>
        </div>
        <Button className="cursor-pointer" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Venue
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search venues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Venues Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVenues.map((venue) => (
          <Card key={venue.id} className="overflow-hidden py-0 gap-0">
            <div className="relative aspect-video">
              {venue.imageUrl ? (
                <img
                  src={venue.imageUrl}
                  alt={venue.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <div className="flex justify-end">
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
                      <DropdownMenuItem onClick={() => openEdit(venue)} className="cursor-pointer">
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Venue
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive cursor-pointer"
                        onClick={() => setDeleteTarget(venue)}
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Venue
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white drop-shadow">{venue.name}</h3>
                  <p className="text-sm text-white/80 drop-shadow">{venue.status}</p>
                </div>
              </div>
            </div>
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>Capacity: {venue.capacity.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <Loader2 className="mx-auto h-8 w-8 text-muted-foreground animate-spin" />
          <span>Loading venues...</span>
        </div>
      ) : (
        filteredVenues.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-16 text-center">
            <MapPin className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No venues found</h3>
          </div>
        )
      )}

      {/* Create / Edit Modal */}
      <Dialog
        open={!!modalType}
        onOpenChange={() => {
          setModalType(null)
          setPreviewImage(null)
          setSelectedFile(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{modalType === 'create' ? 'Add Venue' : 'Edit Venue'}</DialogTitle>
            <DialogDescription aria-describedby={undefined} />
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                className="mt-1"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <Label>Address</Label>
              <Textarea
                className="mt-1"
                placeholder="e.g. 99 Popular Road, Nonthaburi"
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              />
            </div>
            <div>
              <Label>Capacity</Label>
              <Input
                className="mt-1"
                type="number"
                value={form.capacity}
                onChange={(e) => setForm((prev) => ({ ...prev, capacity: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Upload Image</Label>

              {previewImage ? (
                <>
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <img
                      src={previewImage}
                      alt="Venue preview"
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
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer block">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB</p>
                  </label>
                </div>
              )}
            </div>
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
                  <SelectItem className="cursor-pointer" value="ACTIVE">
                    Active
                  </SelectItem>
                  <SelectItem className="cursor-pointer" value="INACTIVE">
                    Inactive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* === Venue map layout === */}
            <div className="rounded-lg border border-dashed p-3 space-y-3">
              <div>
                <p className="text-sm font-semibold">Venue Map</p>
                <p className="text-xs text-muted-foreground">
                  Logical canvas size used to position zones. Zones use these
                  coordinates; the booking page scales the canvas to fit.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Layout Width</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    min={200}
                    value={form.layoutWidth}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, layoutWidth: Number(e.target.value) }))
                    }
                  />
                </div>
                <div>
                  <Label>Layout Height</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    min={200}
                    value={form.layoutHeight}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, layoutHeight: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Map Image URL (optional)</Label>
                <Input
                  className="mt-1"
                  placeholder="https://... (floor plan or photo)"
                  value={form.mapImageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, mapImageUrl: e.target.value }))}
                />
              </div>
            </div>
            <Button
              className="w-full cursor-pointer"
              onClick={modalType === 'create' ? handleCreate : handleUpdate}
            >
              {modalType === 'create' ? 'Create Venue' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Venue</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button variant="destructive" className="cursor-pointer" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
