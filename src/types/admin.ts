export type AdminRoutePath =
  | '/admin'
  | '/admin/login'
  | '/admin/dashboard'
  | '/admin/buses'
  | '/admin/routes'
  | '/admin/schedules'
  | '/admin/bookings'
  | '/admin/customers'
  | '/admin/enquiries'
  | '/admin/packages'
  | '/admin/website-content'
  | '/admin/settings';

export type BusStatus = 'Active' | 'Maintenance' | 'Inactive';
export type RouteStatus = 'Active' | 'Inactive';
export type ScheduleStatus = 'Scheduled' | 'Departed' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid' | 'Partial' | 'Refunded';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
export type EnquiryStatus = 'New' | 'Contacted' | 'Resolved' | 'Archived';
export type PackageStatus = 'Active' | 'Inactive' | 'Archived';
export type WebsiteSectionKey =
  | 'homepage'
  | 'contact'
  | 'about'
  | 'travel_packages'
  | 'announcements'
  | 'settings';

export interface AdminUserProfile {
  id: string;
  user_id: string | null;
  email: string;
  full_name: string;
  role: 'super_admin' | 'admin' | 'staff';
  is_active: boolean;
  created_at: string;
}

export interface BusRecord {
  id: string;
  bus_name: string;
  bus_number: string;
  bus_type: string;
  seat_capacity: number;
  registration_number: string;
  status: BusStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface RouteRecord {
  id: string;
  from_location: string;
  to_location: string;
  boarding_points: string[];
  dropping_points: string[];
  distance_km: number | null;
  estimated_duration: string;
  base_fare: number;
  status: RouteStatus;
  created_at: string;
  updated_at: string;
}

export interface ScheduleRecord {
  id: string;
  bus_id: string;
  route_id: string;
  travel_date: string;
  departure_time: string;
  arrival_time: string;
  fare_override: number | null;
  status: ScheduleStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  bus?: Pick<BusRecord, 'id' | 'bus_name' | 'bus_number' | 'bus_type' | 'seat_capacity'> | null;
  route?: Pick<RouteRecord, 'id' | 'from_location' | 'to_location' | 'base_fare'> | null;
  booked_seats_count?: number;
  available_seats?: number;
}

export interface BookingRecord {
  id: string;
  booking_code: string;
  customer_id: string | null;
  customer_name: string;
  phone: string;
  email: string;
  gender: 'male' | 'female' | 'other';
  schedule_id: string | null;
  bus_id: string | null;
  route_id: string | null;
  bus_label: string;
  route_label: string;
  boarding_point: string;
  dropping_point: string;
  travel_date: string;
  seat_numbers: string[];
  amount: number;
  payment_status: PaymentStatus;
  booking_status: BookingStatus;
  source: string;
  notes: string;
  booking_date: string;
  updated_at: string;
}

export interface CustomerRecord {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  city: string;
  notes: string;
  created_at: string;
  updated_at: string;
  booking_count?: number;
  total_spent?: number;
  last_travel_date?: string | null;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface PackageRecord {
  id: string;
  package_name: string;
  destination: string;
  description: string;
  duration: string;
  price: number;
  inclusions: string[];
  exclusions: string[];
  image_url: string;
  status: PackageStatus;
  created_at: string;
  updated_at: string;
}

export interface WebsiteContentRecord {
  id: string;
  section_key: WebsiteSectionKey;
  title: string;
  subtitle: string;
  body: string;
  cta_label: string;
  image_url: string;
  metadata: Record<string, unknown>;
  is_active: boolean;
  updated_at: string;
}

export interface DashboardStats {
  totalBuses: number;
  activeRoutes: number;
  todaysSchedules: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalCustomers: number;
  newEnquiries: number;
}

export interface PublicWebsiteBundle {
  contentMap: Partial<Record<WebsiteSectionKey, WebsiteContentRecord>>;
  activeRoutes: RouteRecord[];
  activePackages: PackageRecord[];
}
