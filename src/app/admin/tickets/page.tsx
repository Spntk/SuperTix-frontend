/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Search, MoreHorizontal, ScanLine, CheckCircle2 } from 'lucide-react'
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import api from '@/lib/axios'
import type { ApiAdminTicket } from '@/lib/types'
import { ZONE_TYPE_COLORS } from '@/lib/types'

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<ApiAdminTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api.get('/admin/ticket')
      setTickets(res.data)
    } catch {
      toast.error('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTickets()
  }, [fetchTickets])

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      String(t.id).includes(q) ||
      t.qrCode.toLowerCase().includes(q) ||
      t.eventTitle.toLowerCase().includes(q) ||
      t.userName.toLowerCase().includes(q)
    let matchesStatus = true
    if (statusFilter === 'scanned') matchesStatus = t.isScanned
    else if (statusFilter === 'unscanned') matchesStatus = !t.isScanned
    else if (statusFilter !== 'all') matchesStatus = t.orderStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleScan = async (ticketId: number) => {
    try {
      await api.patch(`/ticket/scanned/${ticketId}`)
      toast.success('Ticket marked as scanned')
      fetchTickets()
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Failed')
      else toast.error('Failed')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Tickets</h1>
        <p className="text-muted-foreground">View and manage all issued tickets</p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Total Tickets</p>
          <p className="text-2xl font-bold">{tickets.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Unscanned</p>
          <p className="text-2xl font-bold text-green-600">
            {tickets.filter((t) => !t.isScanned).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Scanned</p>
          <p className="text-2xl font-bold text-blue-600">
            {tickets.filter((t) => t.isScanned).length}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by ID, QR, event, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44 cursor-pointer">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              All Tickets
            </SelectItem>
            <SelectItem value="unscanned" className="cursor-pointer">
              Unscanned
            </SelectItem>
            <SelectItem value="scanned" className="cursor-pointer">
              Scanned
            </SelectItem>
            <SelectItem value="PAID" className="cursor-pointer">
              Order: Paid
            </SelectItem>
            <SelectItem value="CANCELLED" className="cursor-pointer">
              Order: Cancelled
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Zone / Seat</TableHead>
              <TableHead>QR Code</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No tickets
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <span className="font-mono text-sm">#{t.id}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{t.userName}</p>
                      <p className="text-xs text-muted-foreground">{t.userEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="max-w-[200px] truncate font-medium">{t.eventTitle}</p>
                    <p className="text-xs text-muted-foreground">{t.venueName}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: ZONE_TYPE_COLORS[t.zoneType] || '#888' }}
                      />
                      <div>
                        <p className="text-sm font-medium">{t.zoneName}</p>
                        <p className="text-xs text-muted-foreground">Seat {t.seatLabel}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">{t.qrCode}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">#{t.orderId}</span>
                  </TableCell>
                  <TableCell>
                    {t.isScanned ? (
                      <Badge className="bg-blue-100 text-blue-800">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Scanned
                      </Badge>
                    ) : (
                      <Badge className="bg-green-100 text-green-800">Unscanned</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="cursor-pointer">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="cursor-pointer"
                          disabled={t.isScanned}
                          onClick={() => handleScan(t.id)}
                        >
                          <ScanLine className="mr-2 h-4 w-4" />
                          {t.isScanned ? 'Already Scanned' : 'Mark as Scanned'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Showing {filtered.length} of {tickets.length} tickets
      </p>
    </div>
  )
}
