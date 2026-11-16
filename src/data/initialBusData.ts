import { Seat, GalleryPhoto } from '../types/bus';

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
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20gallery/bus%20tollgate%20view.jpeg',
    description: 'Smooth highway transit passing through modern toll plazas.'
  },
  {
    id: 'morning-view',
    title: 'Bus with Morning View',
    category: 'exterior',
    categoryGroup: 'A',
    badge: 'Sunrise',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20gallery/bus%20with%20morning%20view.jpeg',
    description: 'Cinematic exterior look during early morning sunrise travel.'
  },
  {
    id: 'full-seat-view',
    title: 'Full Seat Interior View',
    category: 'interior',
    categoryGroup: 'B',
    badge: 'Luxury',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20gallery/full%20seat%20view.jpeg',
    description: 'Spacious and comfortable luxury seating arrangement inside the bus.'
  },
  {
    id: 'parking-refreshment',
    title: 'Parking & Refreshment Stop',
    category: 'exterior',
    categoryGroup: 'A',
    badge: 'Rest Stop',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20gallery/parking%20&%20refreshment.jpeg',
    description: 'Clean and well-maintained rest stop for passenger refreshment.'
  },
  {
    id: 'seat-front-view',
    title: 'Seat Front View & Legroom',
    category: 'seats',
    categoryGroup: 'C',
    badge: 'Comfort',
    imageUrl: 'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20gallery/seat%20front%20view.jpeg',
    description: 'Ergonomic legroom and premium front perspective from passenger seats.'
  }
];
 


