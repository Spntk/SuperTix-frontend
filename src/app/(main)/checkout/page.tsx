'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import { ArrowLeft, CreditCard, Lock, Ticket, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import api from '@/lib/axios'
import { ZONE_TYPE_COLORS } from '@/lib/types'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, total, clearCart, removeItem } = useCart()
  const { isAuthenticated, user } = useAuth()

  const [isProcessing, setIsProcessing] = useState(false)
  const [formData, setFormData] = useState({
    email: user?.email || '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: user?.name || '',
    agreeTerms: false,
  })

  const eventId = items[0]?.eventId
  const serviceFee = total * 0.1
  const finalTotal = total + serviceFee

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === 'cardNumber') {
      const formatted = value
        .replace(/\s/g, '')
        .replace(/(\d{4})/g, '$1 ')
        .trim()
      setFormData((prev) => ({ ...prev, [name]: formatted.slice(0, 19) }))
      return
    }

    if (name === 'expiry') {
      const cleaned = value.replace(/\D/g, '')
      if (cleaned.length >= 2) {
        setFormData((prev) => ({
          ...prev,
          [name]: cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4),
        }))
      } else {
        setFormData((prev) => ({ ...prev, [name]: cleaned }))
      }
      return
    }

    if (name === 'cvv') {
      setFormData((prev) => ({ ...prev, [name]: value.slice(0, 4) }))
      return
    }

    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isAuthenticated) {
      toast.error('Please sign in')
      router.push('/login')
      return
    }
    if (!formData.agreeTerms) {
      toast.error('Please agree to the terms and conditions')
      return
    }
    if (!eventId) {
      toast.error('Cart is empty')
      return
    }

    setIsProcessing(true)
    try {
      // 1) Create order — backend locks seats for 10 minutes
      const createRes = await api.post('/order/create', {
        eventId,
        seatIds: items.map((i) => i.seat.id),
      })
      const orderId = createRes.data.orderId as number

      // 2) Pay (simulate processing delay)
      await new Promise((r) => setTimeout(r, 1200))
      await api.put(`/order/payment/${orderId}`)

      clearCart()
      toast.success('Payment successful!')
      router.push(`/order/${orderId}/confirmation`)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Payment failed')
      } else {
        toast.error('Unexpected error')
      }
    } finally {
      setIsProcessing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <Ticket className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="mt-6 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add some tickets to proceed with checkout</p>
        <Link href="/events" className="mt-6">
          <Button>Browse Events</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/20 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Checkout</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Form */}
          <div className="order-2 lg:order-1">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="rounded-xl border border-border bg-background p-6">
                <h2 className="mb-4 text-lg font-semibold">Contact Information</h2>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Your tickets will be sent to this email
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-background p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Payment Details</h2>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Lock className="h-4 w-4" /> Secure
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name on Card</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <div className="relative mt-1">
                      <Input
                        id="cardNumber"
                        name="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        required
                        className="pr-12"
                      />
                      <CreditCard className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="expiry">Expiry Date</Label>
                      <Input
                        id="expiry"
                        name="expiry"
                        placeholder="MM/YY"
                        value={formData.expiry}
                        onChange={handleInputChange}
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cvv">CVV</Label>
                      <Input
                        id="cvv"
                        name="cvv"
                        type="password"
                        placeholder="123"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        required
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="terms"
                  checked={formData.agreeTerms}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, agreeTerms: checked as boolean }))
                  }
                />
                <label htmlFor="terms" className="text-sm text-muted-foreground">
                  I agree to the{' '}
                  <Link href="/terms" className="text-primary hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="text-primary hover:underline">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isProcessing}>
                {isProcessing ? (
                  <>
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" /> Pay ฿{finalTotal.toFixed(2)}
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                This is a demo checkout. No real payment will be processed.
              </p>
            </form>
          </div>

          {/* Summary */}
          <div className="order-1 lg:order-2">
            <div className="sticky top-24 rounded-xl border border-border bg-background p-6">
              <h2 className="text-lg font-semibold">Order Summary</h2>

              <div className="mt-4 space-y-3">
                {items.map((item) => (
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

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tickets ({items.length})</span>
                  <span>฿{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Service Fee</span>
                  <span>฿{serviceFee.toFixed(2)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span className="text-primary">฿{finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
