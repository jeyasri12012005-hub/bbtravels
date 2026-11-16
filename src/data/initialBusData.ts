import { Seat, GalleryPhoto, PopularRoute, SpecialOffer, CustomerReview } from '../types/bus';

export const COMPANY_DETAILS = {
  name: 'BB TRAVELS',
  tagline: 'Your Journey, Your Comfort.',
  address: 'South Veli Street, Madurai - 1, Tamil Nadu, India.',
  phone: '7598499066',
  whatsapp: '+91 91595 28343',
  whatsappNumberDigits: '919159528343',
  cities: [
    'Madurai',
    'Chennai',
    'Bengaluru',
    'Coimbatore',
    'Trichy',
    'Salem',
  ],
  boardingPoints: {
    Madurai: ['Mattuthavani Omni Bus Stand', 'Periyar Bus Stand', 'Arapalayam', 'Thirumangalam'],
    Chennai: ['Koyambedu CMBT', 'Guindy', 'Tambaram', 'Perungalathur', 'Ashok Pillar'],
    Bengaluru: ['Madiwala', 'Majestic Bus Stand', 'Electronic City Toll', 'Silk Board', 'Shanthi Nagar'],
    Coimbatore: ['Gandhipuram Omni Bus Stand', 'Hopes College', 'KMCH', 'Singanallur'],
    Trichy: ['Central Bus Stand', 'Chatram Bus Stand', 'Tollgate', 'Samayapuram'],
    Salem: ['New Bus Stand', 'AVR Circle', 'Kondalampatti', 'Seelanaickenpatti'],
  },
};

export const INITIAL_SEATS: Seat[] = [
  // ROW A (Left Side) - 10 seats
  { id: 'A1', row: 1, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A2', row: 2, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  {
    id: 'A3',
    row: 3,
    column: 'left-window',
    deck: 'lower',
    type: 'luxury-recliner',
    fare: 850,
    status: 'booked',
    passenger: {
      name: 'Karthik V.',
      gender: 'male',
      age: 32,
      phone: '7598499066',
      pnr: 'BB-M9041',
      bookedAt: 'Confirmed Booking',
      route: 'Madurai to Chennai',
    },
  },
  { id: 'A4', row: 4, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A5', row: 5, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A6', row: 6, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A7', row: 7, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A8', row: 8, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A9', row: 9, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'A10', row: 10, column: 'left-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },

  // ROW B (Right Side) - 10 seats
  { id: 'B1', row: 1, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  {
    id: 'B2',
    row: 2,
    column: 'right-window',
    deck: 'lower',
    type: 'luxury-recliner',
    fare: 850,
    status: 'booked',
    passenger: {
      name: 'Ananya S.',
      gender: 'female',
      age: 28,
      phone: '7598499066',
      pnr: 'BB-F4280',
      bookedAt: 'Confirmed Booking',
      route: 'Madurai to Bengaluru',
    },
  },
  { id: 'B3', row: 3, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B4', row: 4, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B5', row: 5, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B6', row: 6, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B7', row: 7, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B8', row: 8, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B9', row: 9, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
  { id: 'B10', row: 10, column: 'right-window', deck: 'lower', type: 'luxury-recliner', fare: 850, status: 'available' },
];

// Gallery photographs categorized strictly into A (Exterior), B (Interior), and C (Seats)
export const INITIAL_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'tollgate-view',
    title: 'Bus Tollgate View',
    category: 'exterior',
    categoryGroup: 'A',
    badge: 'Highway',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bus%20toll%20plaza%20view.jpeg',
    description: 'Smooth highway transit passing through modern toll plazas.'
  },
  {
    id: 'morning-view',
    title: 'Bus with Morning View',
    category: 'exterior',
    categoryGroup: 'A',
    badge: 'Sunrise',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bus%20morning%20view.jpeg',
    description: 'Cinematic exterior look during early morning sunrise travel.'
  },
  {
    id: 'full-seat-view',
    title: 'Full Seat Interior View',
    category: 'interior',
    categoryGroup: 'B',
    badge: 'Luxury',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/seat%20full%20view.jpeg',
    description: 'Spacious and comfortable luxury seating arrangement inside the bus.'
  },
  {
    id: 'parking-refreshment',
    title: 'Parking & Refreshment Stop',
    category: 'exterior',
    categoryGroup: 'A',
    badge: 'Rest Stop',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bust%20refreshment%20parking%20view.jpeg',
    description: 'Clean and well-maintained rest stop for passenger refreshment.'
  },
  {
    id: 'seat-front-view',
    title: 'Seat Front View & Legroom',
    category: 'seats',
    categoryGroup: 'C',
    badge: 'Comfort',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/seat%20view.jpeg',
    description: 'Ergonomic legroom and premium front perspective from passenger seats.'
  }
];

export const POPULAR_ROUTES: PopularRoute[] = [
  {
    id: 'madurai-chennai',
    fromCity: 'Madurai',
    toCity: 'Chennai',
    routeLabel: 'Madurai ⇄ Chennai',
    coachType: 'Luxury AC Multi-Axle',
    boardingPoint: 'Mattuthavani Omni Bus Stand',
    droppingPoint: 'Koyambedu CMBT',
    fare: 850,
  },
  {
    id: 'madurai-bengaluru',
    fromCity: 'Madurai',
    toCity: 'Bengaluru',
    routeLabel: 'Madurai ⇄ Bengaluru',
    coachType: 'Overnight Express',
    boardingPoint: 'Mattuthavani Omni Bus Stand',
    droppingPoint: 'Madiwala',
    fare: 850,
  },
  {
    id: 'madurai-coimbatore',
    fromCity: 'Madurai',
    toCity: 'Coimbatore',
    routeLabel: 'Madurai ⇄ Coimbatore',
    coachType: 'Semi-Sleeper Service',
    boardingPoint: 'Mattuthavani Omni Bus Stand',
    droppingPoint: 'Gandhipuram Omni Bus Stand',
    fare: 850,
  },
  {
    id: 'madurai-trichy-salem',
    fromCity: 'Madurai',
    toCity: 'Trichy',
    routeLabel: 'Madurai ⇄ Trichy & Salem',
    coachType: '2+1 Luxury Recliner',
    boardingPoint: 'Mattuthavani Omni Bus Stand',
    droppingPoint: 'Central Bus Stand',
    fare: 850,
  },
];

// Active offers from existing website data (empty until active promotional offers are added)
export const SPECIAL_OFFERS: SpecialOffer[] = [];

// Genuine customer feedback (empty until verified passenger reviews are added)
export const CUSTOMER_REVIEWS: CustomerReview[] = [];
