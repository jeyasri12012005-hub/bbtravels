import {
  Seat,
  GalleryPhoto,
  PopularRoute,
  SpecialOffer,
  CustomerReview,
  BoardingStop,
  AvailableBusOption,
} from '../types/bus';
import { formatTime12h } from '../utils/dateUtils';

export const BOARDING_STOPS_BY_CITY: Record<string, BoardingStop[]> = {
  Madurai: [
    { name: 'Mattuthavani Bus Stand', offsetMinutes: 0, landmark: 'Main Omni Bus Terminus' },
    { name: 'Periyar / South Veli Street', offsetMinutes: 20, landmark: 'BB Travels Head Office' },
    { name: 'Arapalayam Bus Stand', offsetMinutes: 40, landmark: 'West Madurai Pickup Point' },
    { name: 'Thirumangalam', offsetMinutes: 65, landmark: 'NH-44 Highway Toll' },
  ],
  Chennai: [
    { name: 'Koyambedu CMBT', offsetMinutes: 0, landmark: 'Omni Bus Terminal' },
    { name: 'Guindy', offsetMinutes: 20, landmark: 'Kathipara Junction' },
    { name: 'Tambaram', offsetMinutes: 40, landmark: 'MEP / Tambaram Gate' },
    { name: 'Perungalathur', offsetMinutes: 55, landmark: 'Outer Ring Pickup' },
  ],
  Bengaluru: [
    { name: 'Madiwala', offsetMinutes: 0, landmark: 'Total Mall Opp.' },
    { name: 'Silk Board', offsetMinutes: 15, landmark: 'Outer Ring Junction' },
    { name: 'Electronic City Toll', offsetMinutes: 35, landmark: 'Toll Plaza' },
    { name: 'Majestic Bus Stand', offsetMinutes: -30, landmark: 'City Starting Point' },
  ],
  Coimbatore: [
    { name: 'Gandhipuram Omni Bus Stand', offsetMinutes: 0, landmark: 'Platform 2' },
    { name: 'Hopes College', offsetMinutes: 20, landmark: 'Avinashi Road' },
    { name: 'KMCH', offsetMinutes: 30, landmark: 'Bypass Junction' },
    { name: 'Singanallur', offsetMinutes: 45, landmark: 'Bus Stand' },
  ],
  Trichy: [
    { name: 'Central Bus Stand', offsetMinutes: 0, landmark: 'Main Terminus' },
    { name: 'Chatram Bus Stand', offsetMinutes: 20, landmark: 'Rockfort Pickup' },
    { name: 'Tollgate', offsetMinutes: 35, landmark: 'Chennai Bypass' },
    { name: 'Samayapuram', offsetMinutes: 50, landmark: 'Toll Plaza' },
  ],
  Salem: [
    { name: 'New Bus Stand', offsetMinutes: 0, landmark: 'Omni Terminus' },
    { name: 'AVR Circle', offsetMinutes: 15, landmark: 'Roundana' },
    { name: 'Kondalampatti', offsetMinutes: 30, landmark: 'Bypass Junction' },
    { name: 'Seelanaickenpatti', offsetMinutes: 40, landmark: 'Highway Stop' },
  ],
};

export const COMPANY_DETAILS = {
  name: 'BB TRAVELS',
  tagline: 'Your Journey, Your Comfort.',
  address: 'South Veli Street, Madurai - 1, Tamil Nadu, India.',
  phone: '7598499066',
  whatsapp: '7598499066',
  whatsappNumberDigits: '917598499066',
  cities: [
    'Madurai',
    'Chennai',
    'Bengaluru',
    'Coimbatore',
    'Trichy',
    'Salem',
  ],
  boardingPoints: {
    Madurai: BOARDING_STOPS_BY_CITY.Madurai.map((s) => s.name),
    Chennai: BOARDING_STOPS_BY_CITY.Chennai.map((s) => s.name),
    Bengaluru: BOARDING_STOPS_BY_CITY.Bengaluru.map((s) => s.name),
    Coimbatore: BOARDING_STOPS_BY_CITY.Coimbatore.map((s) => s.name),
    Trichy: BOARDING_STOPS_BY_CITY.Trichy.map((s) => s.name),
    Salem: BOARDING_STOPS_BY_CITY.Salem.map((s) => s.name),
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
    boardingPoint: 'Mattuthavani Bus Stand',
    droppingPoint: 'Koyambedu CMBT',
    fare: 850,
  },
  {
    id: 'madurai-bengaluru',
    fromCity: 'Madurai',
    toCity: 'Bengaluru',
    routeLabel: 'Madurai ⇄ Bengaluru',
    coachType: 'Overnight Express',
    boardingPoint: 'Mattuthavani Bus Stand',
    droppingPoint: 'Madiwala',
    fare: 950,
  },
  {
    id: 'madurai-coimbatore',
    fromCity: 'Madurai',
    toCity: 'Coimbatore',
    routeLabel: 'Madurai ⇄ Coimbatore',
    coachType: 'Semi-Sleeper Service',
    boardingPoint: 'Mattuthavani Bus Stand',
    droppingPoint: 'Gandhipuram Omni Bus Stand',
    fare: 650,
  },
  {
    id: 'madurai-trichy-salem',
    fromCity: 'Madurai',
    toCity: 'Trichy',
    routeLabel: 'Madurai ⇄ Trichy & Salem',
    coachType: '2+1 Luxury Recliner',
    boardingPoint: 'Mattuthavani Bus Stand',
    droppingPoint: 'Central Bus Stand',
    fare: 550,
  },
];

const ROUTE_BASE_CONFIG: Record<string, { duration: string; baseFare: number }> = {
  'Madurai-Chennai': { duration: '7h 45m', baseFare: 850 },
  'Chennai-Madurai': { duration: '7h 45m', baseFare: 850 },
  'Madurai-Bengaluru': { duration: '8h 00m', baseFare: 950 },
  'Bengaluru-Madurai': { duration: '8h 00m', baseFare: 950 },
  'Madurai-Coimbatore': { duration: '4h 30m', baseFare: 650 },
  'Coimbatore-Madurai': { duration: '4h 30m', baseFare: 650 },
  'Madurai-Trichy': { duration: '2h 45m', baseFare: 550 },
  'Trichy-Madurai': { duration: '2h 45m', baseFare: 550 },
  'Madurai-Salem': { duration: '4h 15m', baseFare: 650 },
  'Salem-Madurai': { duration: '4h 15m', baseFare: 650 },
};

function addHoursAndMinutes24(time24: string, addHours: number, addMins: number): string {
  const [h, m] = time24.split(':').map(Number);
  const total = ((h * 60 + m + addHours * 60 + addMins) % (24 * 60));
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

export function getDefaultBusesForRoute(fromCity: string, toCity: string): AvailableBusOption[] {
  if (!fromCity || !toCity || fromCity === toCity) return [];
  const key = `${fromCity}-${toCity}`;
  const cfg = ROUTE_BASE_CONFIG[key] || { duration: '6h 30m', baseFare: 850 };

  const durMatch = cfg.duration.match(/(\d+)h\s*(\d+)m/);
  const durH = durMatch ? Number(durMatch[1]) : 6;
  const durM = durMatch ? Number(durMatch[2]) : 30;

  const presets = [
    {
      suffix: 'royal-night',
      busName: 'BB Travels Royal Multi-Axle',
      busNumber: 'BB-01',
      coachType: '2+1 Luxury AC Recliner',
      dep24: '21:30',
      fareDelta: 0,
      booked: ['A3', 'B2'],
    },
    {
      suffix: 'emerald-express',
      busName: 'BB Travels Emerald Express',
      busNumber: 'BB-02',
      coachType: 'AC Multi-Axle Semi-Sleeper',
      dep24: '22:45',
      fareDelta: 100,
      booked: ['A1', 'A5', 'B4'],
    },
    {
      suffix: 'daylight-coach',
      busName: 'BB Travels Morning Luxury',
      busNumber: 'BB-03',
      coachType: 'Executive 2+1 AC Seater',
      dep24: '06:30',
      fareDelta: -50,
      booked: ['B1'],
    },
  ];

  return presets.map((p) => {
    const arr24 = addHoursAndMinutes24(p.dep24, durH, durM);
    const fare = Math.max(450, cfg.baseFare + p.fareDelta);
    return {
      id: `${key.toLowerCase()}-${p.suffix}`,
      scheduleId: null,
      busId: null,
      busName: p.busName,
      busNumber: p.busNumber,
      coachType: p.coachType,
      departureTime24: p.dep24,
      arrivalTime24: arr24,
      departureTimeLabel: formatTime12h(p.dep24),
      arrivalTimeLabel: formatTime12h(arr24),
      durationLabel: cfg.duration,
      fare,
      seatCapacity: 20,
      bookedSeatIds: p.booked,
      source: 'standard',
    };
  });
}

export function createSeatsForBus(
  fare: number,
  bookedSeatIds: string[] = ['A3', 'B2'],
  routeLabel = 'Madurai Route'
): Seat[] {
  const bookedSet = new Set(bookedSeatIds);
  const seats: Seat[] = [];

  for (let row = 1; row <= 10; row++) {
    const id = `A${row}`;
    const isBooked = bookedSet.has(id);
    seats.push({
      id,
      row,
      column: 'left-window',
      deck: 'lower',
      type: 'luxury-recliner',
      fare,
      status: isBooked ? 'booked' : 'available',
      passenger: isBooked
        ? {
            name: row === 3 ? 'Karthik V.' : 'Reserved Passenger',
            gender: row % 2 === 1 ? 'male' : 'female',
            pnr: `BB-${1000 + row}`,
            bookedAt: 'Confirmed Booking',
            route: routeLabel,
          }
        : undefined,
    });
  }

  for (let row = 1; row <= 10; row++) {
    const id = `B${row}`;
    const isBooked = bookedSet.has(id);
    seats.push({
      id,
      row,
      column: 'right-window',
      deck: 'lower',
      type: 'luxury-recliner',
      fare,
      status: isBooked ? 'booked' : 'available',
      passenger: isBooked
        ? {
            name: row === 2 ? 'Ananya S.' : 'Reserved Passenger',
            gender: row % 2 === 0 ? 'female' : 'male',
            pnr: `BB-${2000 + row}`,
            bookedAt: 'Confirmed Booking',
            route: routeLabel,
          }
        : undefined,
    });
  }

  return seats;
}

// Active offers from existing website data (empty until active promotional offers are added)
export const SPECIAL_OFFERS: SpecialOffer[] = [];

// Genuine customer feedback (empty until verified passenger reviews are added)
export const CUSTOMER_REVIEWS: CustomerReview[] = [];
