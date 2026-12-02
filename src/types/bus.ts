export type Gender = 'male' | 'female';

export type SeatStatus = 'available' | 'booked' | 'selected';

export interface Passenger {
  name: string;
  gender: Gender;
  age?: number;
  phone?: string;
  pnr?: string;
  bookedAt?: string;
  route?: string;
}

export interface Seat {
  id: string; // e.g. 'A1', 'A2', ... 'A10', 'B1', ... 'B10'
  row: number; // 1 to 10
  column: 'left-window' | 'right-window';
  deck: 'lower' | 'upper';
  type: 'luxury-recliner' | 'semi-sleeper';
  fare: number;
  status: SeatStatus;
  passenger?: Passenger;
}

export interface SearchCriteria {
  fromCity: string;
  toCity: string;
  journeyDate: string;
}

export interface BoardingStop {
  name: string;
  offsetMinutes: number;
  landmark?: string;
}

export interface AvailableBusOption {
  id: string;
  scheduleId?: string | null;
  busId?: string | null;
  busName: string;
  busNumber: string;
  coachType: string;
  departureTime24: string;
  arrivalTime24: string;
  departureTimeLabel: string;
  arrivalTimeLabel: string;
  durationLabel: string;
  fare: number;
  seatCapacity: number;
  bookedSeatIds: string[];
  source: 'supabase' | 'standard';
}

export interface PopularRoute {
  id: string;
  fromCity: string;
  toCity: string;
  routeLabel: string;
  coachType: string;
  boardingPoint: string;
  droppingPoint: string;
  fare: number;
}

export interface SpecialOffer {
  id: string;
  title: string;
  description: string;
  code?: string;
  validUntil?: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  route?: string;
  rating: number;
  comment: string;
  date?: string;
}

export type PaymentMethod = 'UPI / QR Code' | 'Debit / Credit Card' | 'Net Banking';

export interface BookingFormDetails {
  bookingId?: string;
  passengerName: string;
  mobileNumber: string;
  gender: Gender;
  fromCity: string;
  toCity: string;
  journeyDate: string;
  passengerCount: number;
  boardingPoint: string;
  boardingTime?: string;
  droppingPoint: string;
  busName?: string;
  busNumber?: string;
  coachType?: string;
  departureTime?: string;
  arrivalTime?: string;
  scheduleId?: string | null;
  selectedSeats: string[];
  totalAmount: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: 'Paid' | 'Pending';
  bookingStatus?: 'Confirmed' | 'Pending';
}

export interface ConfirmedBookingRecord {
  bookingId: string;
  passengerName: string;
  mobileNumber: string;
  gender: Gender;
  fromCity: string;
  toCity: string;
  routeLabel: string;
  journeyDate: string;
  busName: string;
  busNumber: string;
  coachType: string;
  departureTime: string;
  arrivalTime: string;
  boardingPoint: string;
  boardingTime: string;
  droppingPoint: string;
  selectedSeats: string[];
  totalAmount: number;
  paymentMethod: PaymentMethod | string;
  paymentStatus: 'Paid' | 'Pending' | 'Partial' | 'Refunded';
  bookingStatus: 'Confirmed' | 'Pending' | 'Cancelled' | 'Completed';
  scheduleId?: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  pnr: string;
  seatId: string;
  passengerName: string;
  gender: Gender;
  phone: string;
  from: string;
  to: string;
  travelDate: string;
  boardingPoint: string;
  droppingPoint: string;
  busType: string;
  fare: number;
  status: 'CONFIRMED' | 'PENDING_WHATSAPP';
  createdAt: string;
}

export type GalleryCategory = 'all' | 'exterior' | 'interior' | 'seats';

export interface GalleryPhoto {
  id: string;
  category: 'exterior' | 'interior' | 'seats';
  categoryGroup: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbackUrl?: string;
  badge: string;
}
