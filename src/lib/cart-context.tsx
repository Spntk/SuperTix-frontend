'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { CartItem, Seat, SeatZone } from '@/lib/types'

interface CartContextType {
  items: CartItem[]
  total: number
  eventId: string | null
  addItem: (eventId: string, seat: Seat, zone: SeatZone) => void
  removeItem: (seatId: string) => void
  clearCart: () => void
  isInCart: (seatId: string) => boolean
  setEventId: (id: string) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [eventId, setEventId] = useState<string | null>(null)

  const total = items.reduce((sum, item) => sum + item.price, 0)

  const addItem = useCallback((eventId: string, seat: Seat, zone: SeatZone) => {
    setItems((prev) => {
      // Don't add if already in cart
      if (prev.some((item) => item.seat.id === seat.id)) {
        return prev
      }
      return [...prev, { eventId, seat, zone, price: zone.price }]
    })
    setEventId(eventId)
  }, [])

  const removeItem = useCallback((seatId: string) => {
    setItems((prev) => prev.filter((item) => item.seat.id !== seatId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setEventId(null)
  }, [])

  const isInCart = useCallback(
    (seatId: string) => {
      return items.some((item) => item.seat.id === seatId)
    },
    [items]
  )

  return (
    <CartContext.Provider
      value={{ items, total, eventId, addItem, removeItem, clearCart, isInCart, setEventId }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
