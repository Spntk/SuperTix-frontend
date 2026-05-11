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

// ===== API types (matches Spring Boot backend) =====

export type ApiZoneType = 'VIP' | 'PREMIUM' | 'STANDARD' | 'ECONOMY'
export type ApiZoneStatus = 'AVAILABLE' | 'SOLD_OUT' | 'CANCELLED'
export type ApiSeatStatus = 'AVAILABLE' | 'LOCKED' | 'BOOKED'
export type ApiEventStatus = 'UPCOMING' | 'ON_SALE' | 'SOLD_OUT' | 'CANCELLED' | 'COMPLETED'
export type ApiOrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED'

export interface ApiEvent {
  id: number
  venueId: number
  title: string
  description: string
  venueName: string
  startDate: string
  saleStartDate: string
  endDate: string
  status: ApiEventStatus
}

export interface ApiEventDetail {
  id: number
  venueId: number
  title: string
  description: string
  venueName: string
  startDate: string
  saleStartDate: string
  endDate: string
  status: ApiEventStatus
}

export type ApiStageDirection = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST'
export type ApiZoneShape = 'RECT' | 'ROUND_RECT' | 'ELLIPSE' | 'POLYGON'

export interface ApiZone {
  id: number
  eventId: number
  name: string
  price: number
  type: ApiZoneType
  status: ApiZoneStatus
  capacity: number
  // Layout metadata (may be null on legacy zones)
  layoutX?: number | null
  layoutY?: number | null
  layoutWidth?: number | null
  layoutHeight?: number | null
  rowCount?: number | null
  colCount?: number | null
  stageDirection?: ApiStageDirection | null
  displayOrder?: number | null
  rotationDeg?: number | null
  zIndex?: number | null
  shape?: ApiZoneShape | null
  polygonPoints?: string | null
  fillColor?: string | null
  borderColor?: string | null
  labelOffsetX?: number | null
  labelOffsetY?: number | null
  parentZoneId?: number | null
}

export interface ApiSeat {
  id: number
  zoneId: number
  zoneName: string
  zoneType: ApiZoneType
  price: number
  rowLabel: string
  seatNumber: number
  status: ApiSeatStatus
  rowIndex?: number | null
  colIndex?: number | null
  displayOrder?: number | null
}

// ===== Combined event-layout payload (GET /event/{id}/layout) =====

export interface ApiVenueLayout {
  id: number
  name: string
  layoutWidth: number | null
  layoutHeight: number | null
  mapImageUrl: string | null
  stageX: number | null
  stageY: number | null
  stageWidth: number | null
  stageHeight: number | null
}

export interface ApiSeatLayout {
  id: number
  rowLabel: string
  seatNumber: number
  rowIndex: number
  colIndex: number
  displayOrder: number
  status: ApiSeatStatus
}

export interface ApiZoneLayout {
  id: number
  name: string
  type: ApiZoneType
  status: ApiZoneStatus
  price: number
  capacity: number
  // All layout fields are nullable — frontend renders an explicit
  // "Layout not yet configured" state when the admin hasn't placed the zone.
  layoutX: number | null
  layoutY: number | null
  layoutWidth: number | null
  layoutHeight: number | null
  rowCount: number | null
  colCount: number | null
  stageDirection: ApiStageDirection | null
  displayOrder: number | null
  rotationDeg: number | null
  zIndex: number | null
  shape: ApiZoneShape | null
  polygonPoints: string | null
  fillColor: string | null
  borderColor: string | null
  labelOffsetX: number | null
  labelOffsetY: number | null
  parentZoneId: number | null
  /** Resolved adjacency chain — every zone id from this one toward the stage. */
  zonesInFrontIds: number[]
  seats: ApiSeatLayout[]
}

export interface ApiEventLayout {
  event: {
    id: number
    title: string
    venueName: string
    startDate: string
    status: ApiEventStatus
  }
  venue: ApiVenueLayout
  zones: ApiZoneLayout[]
}

export interface ApiCartItem {
  eventId: number
  seat: ApiSeat
}

export interface ApiOrderItem {
  seatId: number
  seatLabel: string
  zoneName: string
  price: number
}

export interface ApiOrder {
  id: number
  eventTitle: string
  eventStartDate: string
  totalAmount: number
  status: ApiOrderStatus
  expireAt: string | null
  createdAt: string
  items: ApiOrderItem[]
}

export interface ApiAdminOrder {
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
  items: ApiOrderItem[]
}

export interface ApiTicket {
  id: number
  eventTitle: string
  eventStartDate: string
  venueName: string
  zoneName: string
  seatLabel: string
  qrCode: string
  isScanned: boolean
  createdAt: string
}

export interface ApiAdminTicket {
  id: number
  orderId: number
  orderStatus: ApiOrderStatus
  userId: number
  userName: string
  userEmail: string
  eventTitle: string
  eventStartDate: string
  venueName: string
  zoneName: string
  zoneType: ApiZoneType
  seatLabel: string
  price: number
  qrCode: string
  isScanned: boolean
  createdAt: string
}

// Color mapping for ZoneType (used in seat selection UI)
export const ZONE_TYPE_COLORS: Record<ApiZoneType, string> = {
  VIP: '#DC2626', // red
  PREMIUM: '#F97316', // orange
  STANDARD: '#22C55E', // green
  ECONOMY: '#3B82F6', // blue
}
