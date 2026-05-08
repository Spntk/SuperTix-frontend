'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { ApiCartItem, ApiSeat } from '@/lib/types'

interface CartContextType {
  items: ApiCartItem[]
  total: number
  eventId: number | null
  addItem: (eventId: number, seat: ApiSeat) => void
  removeItem: (seatId: number) => void
  clearCart: () => void
  isInCart: (seatId: number) => boolean
  setEventId: (id: number | null) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ApiCartItem[]>([])
  const [eventId, setEventId] = useState<number | null>(null)

  const total = items.reduce((sum, item) => sum + Number(item.seat.price), 0)

  const addItem = useCallback((evtId: number, seat: ApiSeat) => {
    setItems((prev) => {
      // If switching events, replace cart
      if (prev.length > 0 && prev[0].eventId !== evtId) {
        return [{ eventId: evtId, seat }]
      }
      if (prev.some((item) => item.seat.id === seat.id)) {
        return prev
      }
      return [...prev, { eventId: evtId, seat }]
    })
    setEventId(evtId)
  }, [])

  const removeItem = useCallback((seatId: number) => {
    setItems((prev) => prev.filter((item) => item.seat.id !== seatId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setEventId(null)
  }, [])

  const isInCart = useCallback(
    (seatId: number) => {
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
