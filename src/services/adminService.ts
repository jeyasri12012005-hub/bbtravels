import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient, requireSupabaseClient } from '../lib/supabase';
import type {
  AdminUserProfile,
  BookingRecord,
  BookingStatus,
  BusRecord,
  BusStatus,
  CustomerRecord,
  DashboardStats,
  EnquiryRecord,
  EnquiryStatus,
  PackageRecord,
  PackageStatus,
  PaymentStatus,
  PublicWebsiteBundle,
  RouteRecord,
  RouteStatus,
  ScheduleRecord,
  ScheduleStatus,
  WebsiteContentRecord,
  WebsiteSectionKey,
} from '../types/admin';
import type { AvailableBusOption, ConfirmedBookingRecord } from '../types/bus';
import { getDefaultBusesForRoute } from '../data/initialBusData';
import { formatTime12h } from '../utils/dateUtils';

function todayIsoDate(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

// ============================================================================
// AUTHENTICATION & ADMIN AUTHORIZATION
// ============================================================================

export function buildAdminFromSupabaseUser(user: User): {
  email: string;
  profile: AdminUserProfile;
} {
  const email = user.email || '';
  const metaName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : email.split('@')[0] || 'BB Travels Admin';

  return {
    email,
    profile: {
      id: user.id,
      user_id: user.id,
      email,
      full_name: metaName,
      role: 'admin',
      is_active: true,
      created_at: user.created_at || new Date().toISOString(),
    },
  };
}

export function adminFromSession(session: Session | null): {
  email: string;
  profile: AdminUserProfile;
} | null {
  if (!session?.user) {
    return null;
  }
  return buildAdminFromSupabaseUser(session.user);
}

export async function verifyCurrentAdmin(): Promise<{
  email: string;
  profile: AdminUserProfile;
} | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const {
    data: { session },
    error: sessionError,
  } = await client.auth.getSession();

  if (sessionError || !session?.user) {
    return null;
  }

  return buildAdminFromSupabaseUser(session.user);
}

export async function signInAdminWithEmail(
  email: string,
  password: string
): Promise<{ email: string; profile: AdminUserProfile }> {
  const client = requireSupabaseClient();

  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid email or password.');
  }

  return buildAdminFromSupabaseUser(data.user);
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(error.message || 'Could not update password.');
  }
}

// ============================================================================
// DASHBOARD STATISTICS (Real database counts only)
// ============================================================================

export async function fetchDashboardOverview(): Promise<{
  stats: DashboardStats;
  recentBookings: BookingRecord[];
  recentEnquiries: EnquiryRecord[];
  upcomingSchedules: ScheduleRecord[];
}> {
  const client = requireSupabaseClient();
  const today = todayIsoDate();

  const [
    busesRes,
    routesRes,
    todaysSchedulesRes,
    totalBookingsRes,
    pendingBookingsRes,
    confirmedBookingsRes,
    customersRes,
    newEnquiriesRes,
    recentBookingsRes,
    recentEnquiriesRes,
    upcomingSchedulesRes,
  ] = await Promise.all([
    client.from('buses').select('id', { count: 'exact', head: true }),
    client.from('routes').select('id', { count: 'exact', head: true }).eq('status', 'Active'),
    client
      .from('schedules')
      .select('id', { count: 'exact', head: true })
      .eq('travel_date', today)
      .neq('status', 'Cancelled'),
    client.from('bookings').select('id', { count: 'exact', head: true }),
    client
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('booking_status', 'Pending'),
    client
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('booking_status', 'Confirmed'),
    client.from('customers').select('id', { count: 'exact', head: true }),
    client.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'New'),
    client
      .from('bookings')
      .select('*')
      .order('booking_date', { ascending: false })
      .limit(6),
    client
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
    client
      .from('schedules')
      .select(
        '*, bus:buses(id, bus_name, bus_number, bus_type, seat_capacity), route:routes(id, from_location, to_location, base_fare)'
      )
      .gte('travel_date', today)
      .neq('status', 'Cancelled')
      .order('travel_date', { ascending: true })
      .order('departure_time', { ascending: true })
      .limit(5),
  ]);

  const errors = [
    busesRes.error,
    routesRes.error,
    todaysSchedulesRes.error,
    totalBookingsRes.error,
    pendingBookingsRes.error,
    confirmedBookingsRes.error,
    customersRes.error,
    newEnquiriesRes.error,
  ].filter(Boolean);

  if (errors.length > 0 && errors[0]) {
    throw new Error(errors[0].message);
  }

  return {
    stats: {
      totalBuses: busesRes.count ?? 0,
      activeRoutes: routesRes.count ?? 0,
      todaysSchedules: todaysSchedulesRes.count ?? 0,
      totalBookings: totalBookingsRes.count ?? 0,
      pendingBookings: pendingBookingsRes.count ?? 0,
      confirmedBookings: confirmedBookingsRes.count ?? 0,
      totalCustomers: customersRes.count ?? 0,
      newEnquiries: newEnquiriesRes.count ?? 0,
    },
    recentBookings: (recentBookingsRes.data ?? []) as BookingRecord[],
    recentEnquiries: (recentEnquiriesRes.data ?? []) as EnquiryRecord[],
    upcomingSchedules: (upcomingSchedulesRes.data ?? []) as ScheduleRecord[],
  };
}

// ============================================================================
// BUSES CRUD
// ============================================================================

export async function listBuses(): Promise<BusRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('buses')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as BusRecord[];
}

export async function createBus(
  payload: Omit<BusRecord, 'id' | 'created_at' | 'updated_at'>
): Promise<BusRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client.from('buses').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as BusRecord;
}

export async function updateBus(
  id: string,
  payload: Partial<Omit<BusRecord, 'id' | 'created_at' | 'updated_at'>>
): Promise<BusRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client.from('buses').update(payload).eq('id', id).select().single();
  if (error) throw new Error(error.message);
  return data as BusRecord;
}

export async function setBusStatus(id: string, status: BusStatus): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('buses').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteBus(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('buses').delete().eq('id', id);
  if (error) {
    if (error.code === '23503') {
      throw new Error(
        'This bus is linked to existing schedules. Set it to Inactive instead of deleting.'
      );
    }
    throw new Error(error.message);
  }
}

// ============================================================================
// ROUTES CRUD
// ============================================================================

export async function listRoutes(): Promise<RouteRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('routes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as RouteRecord[];
}

export async function createRoute(
  payload: Omit<RouteRecord, 'id' | 'created_at' | 'updated_at'>
): Promise<RouteRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client.from('routes').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as RouteRecord;
}

export async function updateRoute(
  id: string,
  payload: Partial<Omit<RouteRecord, 'id' | 'created_at' | 'updated_at'>>
): Promise<RouteRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client.from('routes').update(payload).eq('id', id).select().single();
  if (error) throw new Error(error.message);
  return data as RouteRecord;
}

export async function setRouteStatus(id: string, status: RouteStatus): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('routes').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteRoute(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('routes').delete().eq('id', id);
  if (error) {
    if (error.code === '23503') {
      throw new Error(
        'This route is linked to existing schedules. Set it to Inactive instead of deleting.'
      );
    }
    throw new Error(error.message);
  }
}

// ============================================================================
// SCHEDULES CRUD (Connected to Buses & Routes with Logical Available Seats)
// ============================================================================

export async function listSchedules(): Promise<ScheduleRecord[]> {
  const client = requireSupabaseClient();
  const [schedulesRes, bookingsRes] = await Promise.all([
    client
      .from('schedules')
      .select(
        '*, bus:buses(id, bus_name, bus_number, bus_type, seat_capacity), route:routes(id, from_location, to_location, base_fare)'
      )
      .order('travel_date', { ascending: false })
      .order('departure_time', { ascending: true }),
    client
      .from('bookings')
      .select('schedule_id, seat_numbers, booking_status')
      .not('schedule_id', 'is', null)
      .neq('booking_status', 'Cancelled'),
  ]);

  if (schedulesRes.error) throw new Error(schedulesRes.error.message);

  const bookedBySchedule = new Map<string, number>();
  (bookingsRes.data ?? []).forEach((b) => {
    if (!b.schedule_id) return;
    const count = Array.isArray(b.seat_numbers) && b.seat_numbers.length > 0 ? b.seat_numbers.length : 1;
    bookedBySchedule.set(b.schedule_id, (bookedBySchedule.get(b.schedule_id) ?? 0) + count);
  });

  return ((schedulesRes.data ?? []) as ScheduleRecord[]).map((sch) => {
    const capacity = sch.bus?.seat_capacity ?? 20;
    const booked = bookedBySchedule.get(sch.id) ?? 0;
    return {
      ...sch,
      booked_seats_count: booked,
      available_seats: Math.max(0, capacity - booked),
    };
  });
}

export async function createSchedule(
  payload: Omit<
    ScheduleRecord,
    'id' | 'created_at' | 'updated_at' | 'bus' | 'route' | 'booked_seats_count' | 'available_seats'
  >
): Promise<ScheduleRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('schedules')
    .insert(payload)
    .select(
      '*, bus:buses(id, bus_name, bus_number, bus_type, seat_capacity), route:routes(id, from_location, to_location, base_fare)'
    )
    .single();
  if (error) throw new Error(error.message);
  return data as ScheduleRecord;
}

export async function updateSchedule(
  id: string,
  payload: Partial<
    Omit<
      ScheduleRecord,
      'id' | 'created_at' | 'updated_at' | 'bus' | 'route' | 'booked_seats_count' | 'available_seats'
    >
  >
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('schedules').update(payload).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function setScheduleStatus(id: string, status: ScheduleStatus): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('schedules').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// BOOKINGS MANAGEMENT
// ============================================================================

export async function listBookings(): Promise<BookingRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('bookings')
    .select('*')
    .order('booking_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as BookingRecord[];
}

export async function updateBookingStatuses(
  id: string,
  updates: {
    booking_status?: BookingStatus;
    payment_status?: PaymentStatus;
    notes?: string;
  }
): Promise<BookingRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as BookingRecord;
}

// ============================================================================
// CUSTOMERS DIRECTORY & BOOKING HISTORY
// ============================================================================

export async function listCustomersWithSummary(): Promise<{
  customers: CustomerRecord[];
  bookingsByCustomerId: Record<string, BookingRecord[]>;
}> {
  const client = requireSupabaseClient();
  const [customersRes, bookingsRes] = await Promise.all([
    client.from('customers').select('*').order('created_at', { ascending: false }),
    client.from('bookings').select('*').order('booking_date', { ascending: false }),
  ]);

  if (customersRes.error) throw new Error(customersRes.error.message);
  if (bookingsRes.error) throw new Error(bookingsRes.error.message);

  const allBookings = (bookingsRes.data ?? []) as BookingRecord[];
  const bookingsByCustomerId: Record<string, BookingRecord[]> = {};

  allBookings.forEach((bk) => {
    if (bk.customer_id) {
      if (!bookingsByCustomerId[bk.customer_id]) {
        bookingsByCustomerId[bk.customer_id] = [];
      }
      bookingsByCustomerId[bk.customer_id].push(bk);
    }
  });

  const customers = ((customersRes.data ?? []) as CustomerRecord[]).map((cust) => {
    const history = bookingsByCustomerId[cust.id] ?? [];
    const totalSpent = history
      .filter((b) => b.booking_status !== 'Cancelled')
      .reduce((acc, b) => acc + Number(b.amount || 0), 0);
    return {
      ...cust,
      booking_count: history.length,
      total_spent: totalSpent,
      last_travel_date: history[0]?.travel_date || null,
    };
  });

  return { customers, bookingsByCustomerId };
}

// ============================================================================
// ENQUIRIES MANAGEMENT
// ============================================================================

export async function listEnquiries(): Promise<EnquiryRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as EnquiryRecord[];
}

export async function updateEnquiry(
  id: string,
  updates: { status?: EnquiryStatus; admin_notes?: string }
): Promise<EnquiryRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('enquiries')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as EnquiryRecord;
}

export async function deleteEnquiry(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('enquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// TRAVEL PACKAGES CRUD
// ============================================================================

export async function listPackages(): Promise<PackageRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('packages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as PackageRecord[];
}

export async function createPackage(
  payload: Omit<PackageRecord, 'id' | 'created_at' | 'updated_at'>
): Promise<PackageRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client.from('packages').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as PackageRecord;
}

export async function updatePackage(
  id: string,
  payload: Partial<Omit<PackageRecord, 'id' | 'created_at' | 'updated_at'>>
): Promise<PackageRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('packages')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as PackageRecord;
}

export async function setPackageStatus(id: string, status: PackageStatus): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('packages').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deletePackage(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('packages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// WEBSITE CONTENT & SETTINGS MANAGEMENT
// ============================================================================

export async function listWebsiteContent(): Promise<WebsiteContentRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('website_content')
    .select('*')
    .order('section_key', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as WebsiteContentRecord[];
}

export async function upsertWebsiteContent(
  sectionKey: WebsiteSectionKey,
  payload: {
    title: string;
    subtitle: string;
    body: string;
    cta_label: string;
    image_url: string;
    metadata: Record<string, unknown>;
    is_active: boolean;
  }
): Promise<WebsiteContentRecord> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('website_content')
    .upsert(
      {
        section_key: sectionKey,
        ...payload,
      },
      { onConflict: 'section_key' }
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WebsiteContentRecord;
}

// ============================================================================
// PUBLIC WEBSITE SAFE INTEGRATION HOOKS (Silent fallback if unconfigured)
// ============================================================================

export async function fetchPublicWebsiteBundle(): Promise<PublicWebsiteBundle | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const [contentRes, routesRes, packagesRes] = await Promise.all([
      client.from('website_content').select('*').eq('is_active', true),
      client.from('routes').select('*').eq('status', 'Active').order('created_at', { ascending: true }),
      client.from('packages').select('*').eq('status', 'Active').order('created_at', { ascending: false }),
    ]);

    const contentMap: Partial<Record<WebsiteSectionKey, WebsiteContentRecord>> = {};
    if (!contentRes.error && contentRes.data) {
      (contentRes.data as WebsiteContentRecord[]).forEach((row) => {
        contentMap[row.section_key] = row;
      });
    }

    return {
      contentMap,
      activeRoutes: (!routesRes.error && routesRes.data ? routesRes.data : []) as RouteRecord[],
      activePackages: (!packagesRes.error && packagesRes.data
        ? packagesRes.data
        : []) as PackageRecord[],
    };
  } catch {
    return null;
  }
}

export async function fetchPublicAvailableBuses(
  fromCity: string,
  toCity: string,
  journeyDate: string
): Promise<AvailableBusOption[]> {
  const fallback = getDefaultBusesForRoute(fromCity, toCity);
  const client = getSupabaseClient();
  if (!client || !fromCity || !toCity || fromCity === toCity) {
    return fallback;
  }

  try {
    const { data, error } = await client
      .from('schedules')
      .select(
        '*, bus:buses(id, bus_name, bus_number, bus_type, seat_capacity, status), route:routes(id, from_location, to_location, estimated_duration, base_fare, status)'
      )
      .eq('travel_date', journeyDate)
      .neq('status', 'Cancelled')
      .order('departure_time', { ascending: true });

    if (error || !data) {
      return fallback;
    }

    const matching = (data as Array<
      ScheduleRecord & {
        bus?: (ScheduleRecord['bus'] & { status?: string }) | null;
        route?: (ScheduleRecord['route'] & { estimated_duration?: string; status?: string }) | null;
      }
    >).filter(
      (sch) =>
        sch.bus &&
        sch.route &&
        sch.route.from_location.trim().toLowerCase() === fromCity.trim().toLowerCase() &&
        sch.route.to_location.trim().toLowerCase() === toCity.trim().toLowerCase()
    );

    if (matching.length === 0) {
      return fallback;
    }

    const mapped = await Promise.all(
      matching.map(async (sch) => {
        let bookedSeatIds: string[] = [];
        try {
          const { data: seatsData, error: rpcErr } = await client.rpc(
            'get_schedule_booked_seats',
            { p_schedule_id: sch.id }
          );
          if (!rpcErr && Array.isArray(seatsData)) {
            bookedSeatIds = seatsData.map(String);
          }
        } catch {
          bookedSeatIds = [];
        }

        const dep24 = (sch.departure_time || '21:30').slice(0, 5);
        const arr24 = (sch.arrival_time || '05:30').slice(0, 5);
        const fare = Number(sch.fare_override ?? sch.route?.base_fare ?? 850);

        return {
          id: sch.id,
          scheduleId: sch.id,
          busId: sch.bus_id,
          busName: sch.bus?.bus_name || 'BB Travels Coach',
          busNumber: sch.bus?.bus_number || 'BB-01',
          coachType: sch.bus?.bus_type || '2+1 Luxury AC Recliner',
          departureTime24: dep24,
          arrivalTime24: arr24,
          departureTimeLabel: formatTime12h(dep24),
          arrivalTimeLabel: formatTime12h(arr24),
          durationLabel: sch.route?.estimated_duration || 'Direct Express',
          fare,
          seatCapacity: sch.bus?.seat_capacity || 20,
          bookedSeatIds,
          source: 'supabase' as const,
        };
      })
    );

    return mapped;
  } catch {
    return fallback;
  }
}

export async function submitPublicBookingToSupabase(params: {
  customerName: string;
  phone: string;
  email?: string;
  gender: 'male' | 'female';
  routeLabel: string;
  boardingPoint: string;
  droppingPoint: string;
  travelDate: string;
  seatNumbers: string[];
  amount: number;
  scheduleId?: string | null;
  bookingCode?: string;
  paymentStatus?: 'Pending' | 'Paid' | 'Partial' | 'Refunded';
  bookingStatus?: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  busLabel?: string;
  notes?: string;
}): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    const { error } = await client.rpc('submit_public_booking', {
      p_customer_name: params.customerName,
      p_phone: params.phone,
      p_email: params.email || '',
      p_gender: params.gender,
      p_route_label: params.routeLabel,
      p_boarding_point: params.boardingPoint,
      p_dropping_point: params.droppingPoint,
      p_travel_date: params.travelDate,
      p_seat_numbers: params.seatNumbers,
      p_amount: params.amount,
      p_schedule_id: params.scheduleId || null,
      p_booking_code: params.bookingCode || null,
      p_payment_status: params.paymentStatus || 'Paid',
      p_booking_status: params.bookingStatus || 'Confirmed',
      p_bus_label: params.busLabel || '',
      p_notes: params.notes || '',
    });

    // Backward-compatible fallback if Supabase database still runs earlier 11-arg schema
    if (error) {
      await client.rpc('submit_public_booking', {
        p_customer_name: params.customerName,
        p_phone: params.phone,
        p_email: params.email || '',
        p_gender: params.gender,
        p_route_label: params.routeLabel,
        p_boarding_point: params.boardingPoint,
        p_dropping_point: params.droppingPoint,
        p_travel_date: params.travelDate,
        p_seat_numbers: params.seatNumbers,
        p_amount: params.amount,
        p_schedule_id: params.scheduleId || null,
      });
    }
  } catch (err) {
    console.warn('Public booking sync skipped:', err);
  }
}

export async function lookupPublicBookings(query: string): Promise<ConfirmedBookingRecord[]> {
  const clean = query.trim();
  if (!clean || clean.length < 3) return [];

  const client = getSupabaseClient();
  if (!client) return [];

  try {
    const { data, error } = await client.rpc('lookup_public_bookings', {
      p_query: clean,
    });

    if (error || !Array.isArray(data)) {
      return [];
    }

    return data.map((row: Record<string, unknown>) => {
      const routeLabel = String(row.route_label || '');
      const routeParts = routeLabel.split(/\s*(?:to|→|⇄)\s*/i);
      const fromCity = routeParts[0] || 'Madurai';
      const toCity = routeParts[1] || 'Chennai';
      const busLabel = String(row.bus_label || 'BB Travels Coach');
      const timingMatch = String(row.notes || '').match(/Timing:\s*([^|]+)/i);
      const rawBoarding = String(row.boarding_point || '');
      const boardingMatch = rawBoarding.match(/^(.+?)\s*\(([^)]+)\)\s*$/);

      return {
        bookingId: String(row.booking_code || ''),
        passengerName: String(row.customer_name || 'Passenger'),
        mobileNumber: clean.replace(/\D/g, '').length >= 10 ? clean : '',
        gender: 'male',
        fromCity,
        toCity,
        routeLabel: routeLabel || `${fromCity} → ${toCity}`,
        journeyDate: String(row.travel_date || ''),
        busName: busLabel,
        busNumber: '',
        coachType: '2+1 Luxury AC',
        departureTime: timingMatch ? timingMatch[1].trim() : 'As Scheduled',
        arrivalTime: '',
        boardingPoint: boardingMatch ? boardingMatch[1].trim() : rawBoarding,
        boardingTime: boardingMatch ? boardingMatch[2].trim() : '',
        droppingPoint: String(row.dropping_point || ''),
        selectedSeats: Array.isArray(row.seat_numbers) ? row.seat_numbers.map(String) : [],
        totalAmount: Number(row.amount || 0),
        paymentMethod: 'Online Payment',
        paymentStatus: (row.payment_status as ConfirmedBookingRecord['paymentStatus']) || 'Paid',
        bookingStatus: (row.booking_status as ConfirmedBookingRecord['bookingStatus']) || 'Confirmed',
        createdAt: String(row.booking_date || new Date().toISOString()),
      };
    });
  } catch {
    return [];
  }
}

export async function submitPublicEnquiryToSupabase(params: {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('enquiries').insert({
    name: params.name.trim(),
    phone: params.phone.trim(),
    email: params.email?.trim() || '',
    subject: params.subject?.trim() || 'Website Enquiry',
    message: params.message.trim(),
    status: 'New',
  });

  if (error) {
    throw new Error(error.message);
  }
  return true;
}
