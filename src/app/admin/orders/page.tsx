/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Search, MoreHorizontal, Eye, XCircle, Calendar } from 'lucide-react'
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import api from '@/lib/axios'

interface OrderData {
  id: number
  userId: number
  userName: string
  userEmail: string
  eventId: number
  eventTitle: string
  eventStartDate: string
  totalAmount: number
  status: ApiOrderStatus
  expireAt: string | null
  createdAt: string
  items: OrderItemData[]
}

interface OrderItemData {
  seatId: number
  seatLabel: string
  zoneName: string
  price: number
}

type ApiOrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED'

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderData[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewOrder, setViewOrder] = useState<OrderData | null>(null)
  const [cancelTarget, setCancelTarget] = useState<OrderData | null>(null)

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api.get('/admin/order')
      setOrders(res.data)
    } catch {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      String(o.id).includes(q) ||
      o.eventTitle.toLowerCase().includes(q) ||
      o.userName.toLowerCase().includes(q) ||
      o.userEmail.toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalRevenue = filtered
    .filter((o) => o.status === 'PAID')
    .reduce((s, o) => s + Number(o.totalAmount), 0)

  const handleCancel = async () => {
    if (!cancelTarget) return
    try {
      await api.patch(`/admin/order/cancel/${cancelTarget.id}`)
      toast.success('Order cancelled')
      setCancelTarget(null)
      fetchOrders()
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Failed')
      else toast.error('Failed')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground">View and manage ticket orders</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Revenue (filtered, paid)</p>
          <p className="text-2xl font-bold text-primary">B{totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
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
            <SelectItem value="all" className="cursor-pointer">
              All Status
            </SelectItem>
            <SelectItem value="PENDING" className="cursor-pointer">
              Pending
            </SelectItem>
            <SelectItem value="PAID" className="cursor-pointer">
              Paid
            </SelectItem>
            <SelectItem value="CANCELLED" className="cursor-pointer">
              Cancelled
            </SelectItem>
            <SelectItem value="EXPIRED" className="cursor-pointer">
              Expired
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Tickets</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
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
                  No orders
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <span className="font-mono text-sm">#{order.id}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.userName}</p>
                      <p className="text-sm text-muted-foreground">{order.userEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="max-w-[200px] truncate font-medium">{order.eventTitle}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {order.items.length} ticket{order.items.length > 1 ? 's' : ''}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">
                      B{Number(order.totalAmount).toLocaleString()}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[order.status]}>{order.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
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
                          onClick={() => setViewOrder(order)}
                        >
                          <Eye className="mr-2 h-4 w-4" /> View Details
                        </DropdownMenuItem>
                        {order.status !== 'CANCELLED' && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="cursor-pointer text-destructive"
                              onClick={() => setCancelTarget(order)}
                            >
                              <XCircle className="mr-2 h-4 w-4" /> Cancel Order
                            </DropdownMenuItem>
                          </>
                        )}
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
        Showing {filtered.length} of {orders.length} orders
      </p>

      <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{viewOrder?.id}</DialogTitle>
            <DialogDescription>{viewOrder?.eventTitle}</DialogDescription>
          </DialogHeader>
          {viewOrder && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/30 p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Customer</span>
                  <span className="font-medium">{viewOrder.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span>{viewOrder.userEmail}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={statusColors[viewOrder.status]}>{viewOrder.status}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span>{new Date(viewOrder.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Tickets</h4>
                <div className="space-y-2">
                  {viewOrder.items.map((item) => (
                    <div
                      key={item.seatId}
                      className="flex justify-between items-center rounded border p-2 text-sm"
                    >
                      <div>
                        <p className="font-medium">{item.zoneName}</p>
                        <p className="text-xs text-muted-foreground">Seat {item.seatLabel}</p>
                      </div>
                      <span className="font-semibold">B{Number(item.price).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">
                  B{Number(viewOrder.totalAmount).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelTarget} onOpenChange={() => setCancelTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Cancel order <strong>#{cancelTarget?.id}</strong> by {cancelTarget?.userName}? The
              customer will be notified. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => setCancelTarget(null)}
            >
              Keep Order
            </Button>
            <Button variant="destructive" className="cursor-pointer" onClick={handleCancel}>
              Cancel Order
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
