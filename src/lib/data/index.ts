import type { User, Venue, SeatZone, Seat, Event, Order, Ticket } from '@/lib/types'

// Mock Users
export const users: User[] = [
  {
    id: 'user-1',
    email: 'john@example.com',
    name: 'John Doe',
    avatar: '/avatars/john.jpg',
    phone: '+1 555-0123',
    role: 'user',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'user-2',
    email: 'jane@example.com',
    name: 'Jane Smith',
    avatar: '/avatars/jane.jpg',
    phone: '+1 555-0456',
    role: 'user',
    createdAt: new Date('2024-02-20'),
  },
  {
    id: 'admin-1',
    email: 'admin@concerttix.com',
    name: 'Admin User',
    role: 'admin',
    createdAt: new Date('2024-01-01'),
  },
]

// Mock Venues
export const venues: Venue[] = [
  {
    id: 'venue-1',
    name: 'Madison Square Garden',
    address: '4 Pennsylvania Plaza',
    city: 'New York',
    country: 'USA',
    capacity: 20000,
    image: '/venues/msg.jpg',
    description:
      "The world's most famous arena, home to legendary performances and unforgettable moments.",
  },
  {
    id: 'venue-2',
    name: 'The O2 Arena',
    address: 'Peninsula Square',
    city: 'London',
    country: 'UK',
    capacity: 20000,
    image: '/venues/o2.jpg',
    description: "London's premier entertainment venue, hosting the biggest names in music.",
  },
  {
    id: 'venue-3',
    name: 'Staples Center',
    address: '1111 S Figueroa St',
    city: 'Los Angeles',
    country: 'USA',
    capacity: 18000,
    image: '/venues/staples.jpg',
    description: "LA's iconic arena, where stars shine brightest.",
  },
]

// Mock Seat Zones
export const seatZones: SeatZone[] = [
  // Venue 1 - Madison Square Garden
  {
    id: 'zone-1',
    venueId: 'venue-1',
    name: 'VIP Front Row',
    price: 500,
    color: '#DC2626',
    description: 'Premium front row experience',
  },
  {
    id: 'zone-2',
    venueId: 'venue-1',
    name: 'Floor Standing',
    price: 250,
    color: '#F97316',
    description: 'Standing area on the floor',
  },
  {
    id: 'zone-3',
    venueId: 'venue-1',
    name: 'Lower Bowl',
    price: 150,
    color: '#EAB308',
    description: 'Lower level seating',
  },
  {
    id: 'zone-4',
    venueId: 'venue-1',
    name: 'Upper Bowl',
    price: 75,
    color: '#22C55E',
    description: 'Upper level seating',
  },
  {
    id: 'zone-5',
    venueId: 'venue-1',
    name: 'Nosebleed',
    price: 45,
    color: '#3B82F6',
    description: 'Upper level budget seating',
  },
  // Venue 2 - The O2 Arena
  {
    id: 'zone-6',
    venueId: 'venue-2',
    name: 'VIP Box',
    price: 600,
    color: '#DC2626',
    description: 'Exclusive VIP box',
  },
  {
    id: 'zone-7',
    venueId: 'venue-2',
    name: 'Premium',
    price: 300,
    color: '#F97316',
    description: 'Premium seating',
  },
  {
    id: 'zone-8',
    venueId: 'venue-2',
    name: 'Standard',
    price: 120,
    color: '#22C55E',
    description: 'Standard seating',
  },
  // Venue 3 - Staples Center
  {
    id: 'zone-9',
    venueId: 'venue-3',
    name: 'Courtside VIP',
    price: 450,
    color: '#DC2626',
    description: 'Courtside premium experience',
  },
  {
    id: 'zone-10',
    venueId: 'venue-3',
    name: 'Floor Seats',
    price: 200,
    color: '#F97316',
    description: 'Floor level seating',
  },
  {
    id: 'zone-11',
    venueId: 'venue-3',
    name: 'Lower Level',
    price: 120,
    color: '#EAB308',
    description: 'Lower level seating',
  },
  {
    id: 'zone-12',
    venueId: 'venue-3',
    name: 'Upper Level',
    price: 65,
    color: '#22C55E',
    description: 'Upper level seating',
  },
]

// Generate seats for all venues
function generateSeatsForVenue(venueId: string): Seat[] {
  const seats: Seat[] = []
  const zones = seatZones.filter((z) => z.venueId === venueId)

  if (venueId === 'venue-1') {
    // VIP Front Row - 2 rows of 20 seats centered near stage
    const vipZone = zones.find((z) => z.name === 'VIP Front Row')
    if (vipZone) {
      for (let row = 0; row < 2; row++) {
        for (let num = 1; num <= 20; num++) {
          seats.push({
            id: `${venueId}-vip-${row}-${num}`,
            venueId,
            zoneId: vipZone.id,
            row: String.fromCharCode(65 + row),
            number: num,
            status: Math.random() > 0.7 ? 'sold' : 'available',
            x: 200 + (num - 1) * 20,
            y: 120 + row * 25,
          })
        }
      }
    }

    // Floor Standing - 5 rows of 25 seats
    const floorZone = zones.find((z) => z.name === 'Floor Standing')
    if (floorZone) {
      for (let row = 0; row < 5; row++) {
        for (let num = 1; num <= 25; num++) {
          seats.push({
            id: `${venueId}-floor-${row}-${num}`,
            venueId,
            zoneId: floorZone.id,
            row: `F${row + 1}`,
            number: num,
            status: Math.random() > 0.6 ? 'sold' : 'available',
            x: 150 + (num - 1) * 20,
            y: 190 + row * 25,
          })
        }
      }
    }

    // Lower Bowl - curved sections on left and right
    const lowerZone = zones.find((z) => z.name === 'Lower Bowl')
    if (lowerZone) {
      // Left section
      for (let row = 0; row < 8; row++) {
        for (let num = 1; num <= 12; num++) {
          seats.push({
            id: `${venueId}-lower-l-${row}-${num}`,
            venueId,
            zoneId: lowerZone.id,
            row: `L${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.5 ? 'sold' : 'available',
            x: 30 + num * 18 - row * 3,
            y: 100 + row * 22,
          })
        }
      }
      // Right section
      for (let row = 0; row < 8; row++) {
        for (let num = 1; num <= 12; num++) {
          seats.push({
            id: `${venueId}-lower-r-${row}-${num}`,
            venueId,
            zoneId: lowerZone.id,
            row: `R${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.5 ? 'sold' : 'available',
            x: 560 + num * 18 + row * 3,
            y: 100 + row * 22,
          })
        }
      }
    }

    // Upper Bowl - back section with curved seating
    const upperZone = zones.find((z) => z.name === 'Upper Bowl')
    if (upperZone) {
      for (let row = 0; row < 6; row++) {
        const seatsInRow = 30 + row * 2
        const startX = 400 - (seatsInRow * 18) / 2
        for (let num = 1; num <= seatsInRow; num++) {
          seats.push({
            id: `${venueId}-upper-${row}-${num}`,
            venueId,
            zoneId: upperZone.id,
            row: `U${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.4 ? 'sold' : 'available',
            x: startX + (num - 1) * 18,
            y: 370 + row * 22,
          })
        }
      }
    }

    // Nosebleed - very back section
    const nosebleedZone = zones.find((z) => z.name === 'Nosebleed')
    if (nosebleedZone) {
      for (let row = 0; row < 4; row++) {
        const seatsInRow = 40 + row * 2
        const startX = 400 - (seatsInRow * 17) / 2
        for (let num = 1; num <= seatsInRow; num++) {
          seats.push({
            id: `${venueId}-nosebleed-${row}-${num}`,
            venueId,
            zoneId: nosebleedZone.id,
            row: `N${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.3 ? 'sold' : 'available',
            x: startX + (num - 1) * 17,
            y: 520 + row * 22,
          })
        }
      }
    }
  } else if (venueId === 'venue-2') {
    // The O2 Arena - similar layout
    const vipZone = zones.find((z) => z.name === 'VIP Box')
    if (vipZone) {
      for (let row = 0; row < 2; row++) {
        for (let num = 1; num <= 18; num++) {
          seats.push({
            id: `${venueId}-vip-${row}-${num}`,
            venueId,
            zoneId: vipZone.id,
            row: String.fromCharCode(65 + row),
            number: num,
            status: Math.random() > 0.7 ? 'sold' : 'available',
            x: 220 + (num - 1) * 20,
            y: 120 + row * 25,
          })
        }
      }
    }

    const premiumZone = zones.find((z) => z.name === 'Premium')
    if (premiumZone) {
      for (let row = 0; row < 6; row++) {
        for (let num = 1; num <= 24; num++) {
          seats.push({
            id: `${venueId}-premium-${row}-${num}`,
            venueId,
            zoneId: premiumZone.id,
            row: `P${row + 1}`,
            number: num,
            status: Math.random() > 0.55 ? 'sold' : 'available',
            x: 160 + (num - 1) * 20,
            y: 190 + row * 25,
          })
        }
      }
    }

    const standardZone = zones.find((z) => z.name === 'Standard')
    if (standardZone) {
      // Left section
      for (let row = 0; row < 10; row++) {
        for (let num = 1; num <= 10; num++) {
          seats.push({
            id: `${venueId}-std-l-${row}-${num}`,
            venueId,
            zoneId: standardZone.id,
            row: `L${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.45 ? 'sold' : 'available',
            x: 30 + num * 18 - row * 2,
            y: 100 + row * 22,
          })
        }
      }
      // Right section
      for (let row = 0; row < 10; row++) {
        for (let num = 1; num <= 10; num++) {
          seats.push({
            id: `${venueId}-std-r-${row}-${num}`,
            venueId,
            zoneId: standardZone.id,
            row: `R${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.45 ? 'sold' : 'available',
            x: 590 + num * 18 + row * 2,
            y: 100 + row * 22,
          })
        }
      }
      // Back section
      for (let row = 0; row < 8; row++) {
        const seatsInRow = 32 + row * 2
        const startX = 400 - (seatsInRow * 17) / 2
        for (let num = 1; num <= seatsInRow; num++) {
          seats.push({
            id: `${venueId}-std-b-${row}-${num}`,
            venueId,
            zoneId: standardZone.id,
            row: `B${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.4 ? 'sold' : 'available',
            x: startX + (num - 1) * 17,
            y: 380 + row * 22,
          })
        }
      }
    }
  } else if (venueId === 'venue-3') {
    // Staples Center - using its own zones
    const vipZone = zones.find((z) => z.name === 'Courtside VIP')
    const floorZone = zones.find((z) => z.name === 'Floor Seats')
    const lowerZone = zones.find((z) => z.name === 'Lower Level')
    const upperZone = zones.find((z) => z.name === 'Upper Level')

    // Courtside VIP section
    if (vipZone) {
      for (let row = 0; row < 2; row++) {
        for (let num = 1; num <= 20; num++) {
          seats.push({
            id: `${venueId}-vip-${row}-${num}`,
            venueId,
            zoneId: vipZone.id,
            row: String.fromCharCode(65 + row),
            number: num,
            status: Math.random() > 0.7 ? 'sold' : 'available',
            x: 200 + (num - 1) * 20,
            y: 120 + row * 25,
          })
        }
      }
    }

    // Floor Seats
    if (floorZone) {
      for (let row = 0; row < 5; row++) {
        for (let num = 1; num <= 25; num++) {
          seats.push({
            id: `${venueId}-floor-${row}-${num}`,
            venueId,
            zoneId: floorZone.id,
            row: `F${row + 1}`,
            number: num,
            status: Math.random() > 0.6 ? 'sold' : 'available',
            x: 150 + (num - 1) * 20,
            y: 190 + row * 25,
          })
        }
      }
    }

    // Lower Level - Side sections
    if (lowerZone) {
      for (let row = 0; row < 8; row++) {
        for (let num = 1; num <= 10; num++) {
          seats.push({
            id: `${venueId}-side-l-${row}-${num}`,
            venueId,
            zoneId: lowerZone.id,
            row: `L${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.5 ? 'sold' : 'available',
            x: 30 + num * 18,
            y: 100 + row * 22,
          })
          seats.push({
            id: `${venueId}-side-r-${row}-${num}`,
            venueId,
            zoneId: lowerZone.id,
            row: `R${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.5 ? 'sold' : 'available',
            x: 590 + num * 18,
            y: 100 + row * 22,
          })
        }
      }
    }

    // Upper Level - Back section
    if (upperZone) {
      for (let row = 0; row < 6; row++) {
        const seatsInRow = 30 + row * 2
        const startX = 400 - (seatsInRow * 17) / 2
        for (let num = 1; num <= seatsInRow; num++) {
          seats.push({
            id: `${venueId}-back-${row}-${num}`,
            venueId,
            zoneId: upperZone.id,
            row: `B${String.fromCharCode(65 + row)}`,
            number: num,
            status: Math.random() > 0.4 ? 'sold' : 'available',
            x: startX + (num - 1) * 17,
            y: 380 + row * 22,
          })
        }
      }
    }
  }

  return seats
}

// Generate all seats for all venues
export const seats: Seat[] = [
  ...generateSeatsForVenue('venue-1'),
  ...generateSeatsForVenue('venue-2'),
  ...generateSeatsForVenue('venue-3'),
]

// Mock Events
export const events: Event[] = [
  {
    id: 'event-1',
    title: 'Midnight Dreams World Tour',
    artist: 'The Weeknd',
    description:
      'Experience the magic of The Weeknd live on his Midnight Dreams World Tour. An unforgettable night of chart-topping hits and stunning visuals.',
    venueId: 'venue-1',
    date: '2026-06-15',
    time: '20:00',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=600&fit=crop',
    category: 'concert',
    status: 'upcoming',
    minPrice: 45,
    maxPrice: 500,
    featured: true,
  },
  {
    id: 'event-2',
    title: 'Renaissance World Tour',
    artist: 'Beyonce',
    description:
      'Queen Bey returns with her most spectacular show yet. Join millions of fans celebrating the Renaissance album live.',
    venueId: 'venue-2',
    date: '2026-07-20',
    time: '19:30',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=600&fit=crop',
    category: 'concert',
    status: 'upcoming',
    minPrice: 120,
    maxPrice: 600,
    featured: true,
  },
  {
    id: 'event-3',
    title: 'Summer Beats Festival',
    artist: 'Various Artists',
    description:
      'Three days of non-stop music featuring the hottest artists in pop, rock, and electronic music.',
    venueId: 'venue-3',
    date: '2026-08-10',
    time: '14:00',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=600&fit=crop',
    category: 'festival',
    status: 'upcoming',
    minPrice: 150,
    maxPrice: 450,
    featured: true,
  },
  {
    id: 'event-4',
    title: 'Comedy Night Special',
    artist: 'Kevin Hart',
    description:
      "Get ready to laugh until your sides hurt with Kevin Hart's brand new stand-up special.",
    venueId: 'venue-1',
    date: '2026-05-25',
    time: '21:00',
    image: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800&h=600&fit=crop',
    category: 'comedy',
    status: 'upcoming',
    minPrice: 65,
    maxPrice: 200,
  },
  {
    id: 'event-5',
    title: 'Hamilton: The Musical',
    artist: 'Original Broadway Cast',
    description: "The revolutionary musical that changed Broadway forever. Don't miss your shot!",
    venueId: 'venue-2',
    date: '2026-09-05',
    time: '19:00',
    image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&h=600&fit=crop',
    category: 'theater',
    status: 'upcoming',
    minPrice: 89,
    maxPrice: 350,
  },
  {
    id: 'event-6',
    title: 'Electronic Nights',
    artist: 'Calvin Harris',
    description: 'Feel the bass drop with Calvin Harris in an electrifying night of EDM bangers.',
    venueId: 'venue-3',
    date: '2026-06-28',
    time: '22:00',
    image: 'https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0?w=800&h=600&fit=crop',
    category: 'concert',
    status: 'upcoming',
    minPrice: 55,
    maxPrice: 180,
  },
  {
    id: 'event-7',
    title: 'Rock Legends Live',
    artist: 'Foo Fighters',
    description:
      'Rock and roll never dies! Join the Foo Fighters for an epic night of rock anthems.',
    venueId: 'venue-1',
    date: '2026-07-12',
    time: '20:30',
    image: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&h=600&fit=crop',
    category: 'concert',
    status: 'upcoming',
    minPrice: 75,
    maxPrice: 280,
  },
  {
    id: 'event-8',
    title: 'Jazz Under the Stars',
    artist: 'Herbie Hancock',
    description:
      'An intimate evening of jazz classics under the open sky with the legendary Herbie Hancock.',
    venueId: 'venue-2',
    date: '2026-08-22',
    time: '19:00',
    image: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&h=600&fit=crop',
    category: 'concert',
    status: 'upcoming',
    minPrice: 95,
    maxPrice: 250,
  },
]

// Mock Orders
export const orders: Order[] = [
  {
    id: 'order-1',
    userId: 'user-1',
    eventId: 'event-1',
    tickets: [
      {
        id: 'ticket-1',
        eventId: 'event-1',
        seatId: 'seat-vip-0-5',
        zoneId: 'zone-1',
        price: 500,
        status: 'active',
      },
      {
        id: 'ticket-2',
        eventId: 'event-1',
        seatId: 'seat-vip-0-6',
        zoneId: 'zone-1',
        price: 500,
        status: 'active',
      },
    ],
    totalAmount: 1000,
    status: 'confirmed',
    paymentMethod: 'Credit Card',
    createdAt: new Date('2026-03-15'),
    qrCode: 'QR-ORD-001',
  },
  {
    id: 'order-2',
    userId: 'user-1',
    eventId: 'event-3',
    tickets: [
      {
        id: 'ticket-3',
        eventId: 'event-3',
        seatId: 'seat-lower-l-2-10',
        zoneId: 'zone-3',
        price: 150,
        status: 'active',
      },
    ],
    totalAmount: 150,
    status: 'confirmed',
    paymentMethod: 'PayPal',
    createdAt: new Date('2026-04-01'),
    qrCode: 'QR-ORD-002',
  },
  {
    id: 'order-3',
    userId: 'user-2',
    eventId: 'event-2',
    tickets: [
      {
        id: 'ticket-4',
        eventId: 'event-2',
        seatId: 'seat-floor-1-25',
        zoneId: 'zone-7',
        price: 300,
        status: 'active',
      },
      {
        id: 'ticket-5',
        eventId: 'event-2',
        seatId: 'seat-floor-1-26',
        zoneId: 'zone-7',
        price: 300,
        status: 'active',
      },
      {
        id: 'ticket-6',
        eventId: 'event-2',
        seatId: 'seat-floor-1-27',
        zoneId: 'zone-7',
        price: 300,
        status: 'active',
      },
    ],
    totalAmount: 900,
    status: 'confirmed',
    paymentMethod: 'Credit Card',
    createdAt: new Date('2026-04-10'),
    qrCode: 'QR-ORD-003',
  },
]

// Helper functions
export function getEventById(id: string): Event | undefined {
  return events.find((e) => e.id === id)
}

export function getVenueById(id: string): Venue | undefined {
  return venues.find((v) => v.id === id)
}

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id)
}

export function getZonesByVenueId(venueId: string): SeatZone[] {
  return seatZones.filter((z) => z.venueId === venueId)
}

export function getSeatsByVenueId(venueId: string): Seat[] {
  return seats.filter((s) => s.venueId === venueId)
}

export function getOrdersByUserId(userId: string): Order[] {
  return orders.filter((o) => o.userId === userId)
}

export function getZoneById(id: string): SeatZone | undefined {
  return seatZones.find((z) => z.id === id)
}

export function getEventsByCategory(category: string): Event[] {
  return events.filter((e) => e.category === category)
}

export function getFeaturedEvents(): Event[] {
  return events.filter((e) => e.featured)
}

export function searchEvents(query: string): Event[] {
  const lowerQuery = query.toLowerCase()
  return events.filter(
    (e) =>
      e.title.toLowerCase().includes(lowerQuery) ||
      e.artist.toLowerCase().includes(lowerQuery) ||
      e.category.toLowerCase().includes(lowerQuery)
  )
}
