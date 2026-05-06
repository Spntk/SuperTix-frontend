// User Types
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  phone?: string
  role: 'user' | 'admin'
  createdAt: Date
}

// Venue Types
export interface Venue {
  id: string
  name: string
  address: string
  city: string
  country: string
  capacity: number
  image: string
  description: string
}

// Seat Zone Types
export interface SeatZone {
  id: string
  venueId: string
  name: string
  price: number
  color: string
  description: string
}

// Seat Types
export interface Seat {
  id: string
  venueId: string
  zoneId: string
  row: string
  number: number
  status: 'available' | 'reserved' | 'sold'
  x: number
  y: number
}

// Event Types
export interface Event {
  id: string
  title: string
  artist: string
  description: string
  venueId: string
  date: string
  time: string
  image: string
  category: EventCategory
  status: 'upcoming' | 'sold-out' | 'cancelled'
  minPrice: number
  maxPrice: number
  featured?: boolean
}

export type EventCategory = 'concert' | 'festival' | 'theater' | 'comedy' | 'sports' | 'other'

// Ticket Types
export interface Ticket {
  id: string
  eventId: string
  seatId: string
  zoneId: string
  price: number
  status: 'active' | 'used' | 'cancelled'
}

// Order Types
export interface Order {
  id: string
  userId: string
  eventId: string
  tickets: Ticket[]
  totalAmount: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'refunded'
  paymentMethod: string
  createdAt: Date
  qrCode?: string
}

// Cart Types
export interface CartItem {
  eventId: string
  seat: Seat
  zone: SeatZone
  price: number
}

export interface Cart {
  items: CartItem[]
  total: number
}

// Auth Types
export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

// Filter Types
export interface EventFilters {
  category?: EventCategory
  dateFrom?: string
  dateTo?: string
  priceMin?: number
  priceMax?: number
  city?: string
  search?: string
}

// Stats Types (Admin)
export interface DashboardStats {
  totalUsers: number
  totalEvents: number
  totalOrders: number
  totalRevenue: number
  recentOrders: Order[]
  upcomingEvents: Event[]
}
