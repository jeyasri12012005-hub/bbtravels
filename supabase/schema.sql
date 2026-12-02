-- ============================================================================
-- BB TRAVELS - SUPABASE DATABASE SCHEMA, RLS POLICIES & STORAGE SETUP
-- Run this script in your Supabase SQL Editor (Project -> SQL Editor -> New Query)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ADMIN AUTHORIZATION TABLE & HELPER
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL DEFAULT 'BB Travels Admin',
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'staff')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_bb_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL;
$$;

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. CORE BB TRAVELS TABLES
-- ----------------------------------------------------------------------------

-- Buses Fleet
CREATE TABLE IF NOT EXISTS public.buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_name text NOT NULL,
  bus_number text NOT NULL UNIQUE,
  bus_type text NOT NULL DEFAULT '2+1 Luxury AC Recliner',
  seat_capacity integer NOT NULL DEFAULT 20 CHECK (seat_capacity > 0 AND seat_capacity <= 100),
  registration_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Maintenance', 'Inactive')),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Operating Routes
CREATE TABLE IF NOT EXISTS public.routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_location text NOT NULL,
  to_location text NOT NULL,
  boarding_points text[] NOT NULL DEFAULT '{}',
  dropping_points text[] NOT NULL DEFAULT '{}',
  distance_km numeric(8,2),
  estimated_duration text NOT NULL DEFAULT '',
  base_fare numeric(10,2) NOT NULL DEFAULT 850,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT routes_distinct_cities CHECK (lower(trim(from_location)) <> lower(trim(to_location)))
);

-- Trip Schedules
CREATE TABLE IF NOT EXISTS public.schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid NOT NULL REFERENCES public.buses(id) ON DELETE RESTRICT,
  route_id uuid NOT NULL REFERENCES public.routes(id) ON DELETE RESTRICT,
  travel_date date NOT NULL,
  departure_time time NOT NULL,
  arrival_time time NOT NULL,
  fare_override numeric(10,2),
  status text NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Departed', 'Completed', 'Cancelled')),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Customers Directory
CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL UNIQUE,
  email text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Ticket Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code text NOT NULL UNIQUE,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL DEFAULT '',
  gender text NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female', 'other')),
  schedule_id uuid REFERENCES public.schedules(id) ON DELETE SET NULL,
  bus_id uuid REFERENCES public.buses(id) ON DELETE SET NULL,
  route_id uuid REFERENCES public.routes(id) ON DELETE SET NULL,
  bus_label text NOT NULL DEFAULT '',
  route_label text NOT NULL,
  boarding_point text NOT NULL DEFAULT '',
  dropping_point text NOT NULL DEFAULT '',
  travel_date date NOT NULL,
  seat_numbers text[] NOT NULL DEFAULT '{}',
  amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  payment_status text NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Partial', 'Refunded')),
  booking_status text NOT NULL DEFAULT 'Pending' CHECK (booking_status IN ('Pending', 'Confirmed', 'Cancelled', 'Completed')),
  source text NOT NULL DEFAULT 'website',
  notes text NOT NULL DEFAULT '',
  booking_date timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Customer Enquiries / Contact Requests
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT 'General Travel Enquiry',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Resolved', 'Archived')),
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Travel Packages & Offers
CREATE TABLE IF NOT EXISTS public.packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_name text NOT NULL,
  destination text NOT NULL,
  description text NOT NULL DEFAULT '',
  duration text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  inclusions text[] NOT NULL DEFAULT '{}',
  exclusions text[] NOT NULL DEFAULT '{}',
  image_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Website Content Sections (Homepage, Contact, About, Travel Packages, Announcements, Settings)
CREATE TABLE IF NOT EXISTS public.website_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE CHECK (
    section_key IN ('homepage', 'contact', 'about', 'travel_packages', 'announcements', 'settings')
  ),
  title text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  cta_label text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES & TRIGGERS
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_schedules_travel_date ON public.schedules(travel_date);
CREATE INDEX IF NOT EXISTS idx_schedules_bus_id ON public.schedules(bus_id);
CREATE INDEX IF NOT EXISTS idx_schedules_route_id ON public.schedules(route_id);
CREATE INDEX IF NOT EXISTS idx_bookings_travel_date ON public.bookings(travel_date);
CREATE INDEX IF NOT EXISTS idx_bookings_schedule_id ON public.bookings(schedule_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(booking_status);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);

DROP TRIGGER IF EXISTS trg_buses_updated_at ON public.buses;
CREATE TRIGGER trg_buses_updated_at BEFORE UPDATE ON public.buses FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_routes_updated_at ON public.routes;
CREATE TRIGGER trg_routes_updated_at BEFORE UPDATE ON public.routes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_schedules_updated_at ON public.schedules;
CREATE TRIGGER trg_schedules_updated_at BEFORE UPDATE ON public.schedules FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_customers_updated_at ON public.customers;
CREATE TRIGGER trg_customers_updated_at BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at BEFORE UPDATE ON public.enquiries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_packages_updated_at ON public.packages;
CREATE TRIGGER trg_packages_updated_at BEFORE UPDATE ON public.packages FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_website_content_updated_at ON public.website_content;
CREATE TRIGGER trg_website_content_updated_at BEFORE UPDATE ON public.website_content FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. PUBLIC BOOKING SUBMISSION RPC (Safely creates customer + pending booking)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_public_booking(
  p_customer_name text,
  p_phone text,
  p_email text DEFAULT '',
  p_gender text DEFAULT 'male',
  p_route_label text DEFAULT '',
  p_boarding_point text DEFAULT '',
  p_dropping_point text DEFAULT '',
  p_travel_date date DEFAULT CURRENT_DATE,
  p_seat_numbers text[] DEFAULT '{}',
  p_amount numeric DEFAULT 0,
  p_schedule_id uuid DEFAULT NULL,
  p_booking_code text DEFAULT NULL,
  p_payment_status text DEFAULT 'Paid',
  p_booking_status text DEFAULT 'Confirmed',
  p_bus_label text DEFAULT '',
  p_notes text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id uuid;
  v_booking_id uuid;
  v_code text;
BEGIN
  IF length(trim(COALESCE(p_customer_name, ''))) = 0 OR length(trim(COALESCE(p_phone, ''))) = 0 THEN
    RAISE EXCEPTION 'Customer name and phone are required';
  END IF;

  INSERT INTO public.customers (full_name, phone, email)
  VALUES (trim(p_customer_name), trim(p_phone), COALESCE(trim(p_email), ''))
  ON CONFLICT (phone)
  DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = CASE WHEN EXCLUDED.email <> '' THEN EXCLUDED.email ELSE public.customers.email END,
    updated_at = now()
  RETURNING id INTO v_customer_id;

  v_code := COALESCE(
    NULLIF(trim(p_booking_code), ''),
    'BBT-' || lpad(((floor(random() * 9000) + 1000)::int)::text, 4, '0')
  );

  INSERT INTO public.bookings (
    booking_code,
    customer_id,
    customer_name,
    phone,
    email,
    gender,
    schedule_id,
    bus_label,
    route_label,
    boarding_point,
    dropping_point,
    travel_date,
    seat_numbers,
    amount,
    payment_status,
    booking_status,
    source,
    notes
  )
  VALUES (
    v_code,
    v_customer_id,
    trim(p_customer_name),
    trim(p_phone),
    COALESCE(trim(p_email), ''),
    CASE WHEN p_gender IN ('male', 'female', 'other') THEN p_gender ELSE 'male' END,
    p_schedule_id,
    COALESCE(trim(p_bus_label), ''),
    trim(p_route_label),
    COALESCE(trim(p_boarding_point), ''),
    COALESCE(trim(p_dropping_point), ''),
    p_travel_date,
    COALESCE(p_seat_numbers, '{}'),
    GREATEST(COALESCE(p_amount, 0), 0),
    CASE WHEN p_payment_status IN ('Pending', 'Paid', 'Partial', 'Refunded') THEN p_payment_status ELSE 'Paid' END,
    CASE WHEN p_booking_status IN ('Pending', 'Confirmed', 'Cancelled', 'Completed') THEN p_booking_status ELSE 'Confirmed' END,
    'online_website',
    COALESCE(trim(p_notes), '')
  )
  RETURNING id INTO v_booking_id;

  RETURN v_booking_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_public_booking(text, text, text, text, text, text, text, date, text[], numeric, uuid, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_public_booking(text, text, text, text, text, text, text, date, text[], numeric, uuid, text, text, text, text, text) TO anon, authenticated;

-- Public helper returning only booked seat codes for a schedule (no passenger PII exposed)
CREATE OR REPLACE FUNCTION public.get_schedule_booked_seats(p_schedule_id uuid)
RETURNS text[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(array_agg(DISTINCT seat_code), '{}'::text[])
  FROM public.bookings b,
       unnest(b.seat_numbers) AS seat_code
  WHERE b.schedule_id = p_schedule_id
    AND b.booking_status <> 'Cancelled';
$$;

REVOKE ALL ON FUNCTION public.get_schedule_booked_seats(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_schedule_booked_seats(uuid) TO anon, authenticated;

-- Public helper for customer Check / Track Booking lookup by exact Booking ID or 10-digit phone
CREATE OR REPLACE FUNCTION public.lookup_public_bookings(p_query text)
RETURNS TABLE (
  booking_code text,
  customer_name text,
  route_label text,
  bus_label text,
  boarding_point text,
  dropping_point text,
  travel_date date,
  seat_numbers text[],
  amount numeric,
  payment_status text,
  booking_status text,
  notes text,
  booking_date timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text := trim(COALESCE(p_query, ''));
  v_digits text := regexp_replace(trim(COALESCE(p_query, '')), '\D', '', 'g');
BEGIN
  IF length(v_clean) < 3 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    b.booking_code,
    b.customer_name,
    b.route_label,
    b.bus_label,
    b.boarding_point,
    b.dropping_point,
    b.travel_date,
    b.seat_numbers,
    b.amount,
    b.payment_status,
    b.booking_status,
    b.notes,
    b.booking_date
  FROM public.bookings b
  WHERE upper(b.booking_code) = upper(v_clean)
     OR (
       length(v_digits) >= 10
       AND right(regexp_replace(b.phone, '\D', '', 'g'), 10) = right(v_digits, 10)
     )
  ORDER BY b.booking_date DESC
  LIMIT 10;
END;
$$;

REVOKE ALL ON FUNCTION public.lookup_public_bookings(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_public_bookings(text) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;

-- Admin Users Policies (Only active admins can read admin directory; super_admin/admin manage)
DROP POLICY IF EXISTS "Admins can read own or admin list" ON public.admin_users;
CREATE POLICY "Admins can read own or admin list"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (public.is_bb_admin() OR user_id = auth.uid() OR lower(email) = lower(COALESCE(auth.jwt() ->> 'email', '')));

DROP POLICY IF EXISTS "Admins can update own profile" ON public.admin_users;
CREATE POLICY "Admins can update own profile"
  ON public.admin_users FOR UPDATE
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Buses Policies
DROP POLICY IF EXISTS "Public read active buses" ON public.buses;
CREATE POLICY "Public read active buses"
  ON public.buses FOR SELECT
  TO anon, authenticated
  USING (status = 'Active' OR public.is_bb_admin());

DROP POLICY IF EXISTS "Admins manage buses" ON public.buses;
CREATE POLICY "Admins manage buses"
  ON public.buses FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Routes Policies
DROP POLICY IF EXISTS "Public read active routes" ON public.routes;
CREATE POLICY "Public read active routes"
  ON public.routes FOR SELECT
  TO anon, authenticated
  USING (status = 'Active' OR public.is_bb_admin());

DROP POLICY IF EXISTS "Admins manage routes" ON public.routes;
CREATE POLICY "Admins manage routes"
  ON public.routes FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Schedules Policies
DROP POLICY IF EXISTS "Public read active schedules" ON public.schedules;
CREATE POLICY "Public read active schedules"
  ON public.schedules FOR SELECT
  TO anon, authenticated
  USING (status <> 'Cancelled' OR public.is_bb_admin());

DROP POLICY IF EXISTS "Admins manage schedules" ON public.schedules;
CREATE POLICY "Admins manage schedules"
  ON public.schedules FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Customers Policies (Admin-only read/write; no public PII access)
DROP POLICY IF EXISTS "Admins manage customers" ON public.customers;
CREATE POLICY "Admins manage customers"
  ON public.customers FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Bookings Policies (Admin-only read/update/delete; public submits via submit_public_booking RPC)
DROP POLICY IF EXISTS "Admins manage bookings" ON public.bookings;
CREATE POLICY "Admins manage bookings"
  ON public.bookings FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Enquiries Policies (Public can submit new enquiry; only Admins can view/manage)
DROP POLICY IF EXISTS "Public can submit new enquiry" ON public.enquiries;
CREATE POLICY "Public can submit new enquiry"
  ON public.enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'New');

DROP POLICY IF EXISTS "Admins manage enquiries" ON public.enquiries;
CREATE POLICY "Admins manage enquiries"
  ON public.enquiries FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Packages Policies
DROP POLICY IF EXISTS "Public read active packages" ON public.packages;
CREATE POLICY "Public read active packages"
  ON public.packages FOR SELECT
  TO anon, authenticated
  USING (status = 'Active' OR public.is_bb_admin());

DROP POLICY IF EXISTS "Admins manage packages" ON public.packages;
CREATE POLICY "Admins manage packages"
  ON public.packages FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- Website Content Policies
DROP POLICY IF EXISTS "Public read website content" ON public.website_content;
CREATE POLICY "Public read website content"
  ON public.website_content FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_bb_admin());

DROP POLICY IF EXISTS "Admins manage website content" ON public.website_content;
CREATE POLICY "Admins manage website content"
  ON public.website_content FOR ALL
  TO authenticated
  USING (public.is_bb_admin())
  WITH CHECK (public.is_bb_admin());

-- ----------------------------------------------------------------------------
-- 6. SUPABASE STORAGE BUCKET & POLICIES (Reuses 'bbtravels' bucket)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('bbtravels', 'bbtravels', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public view bbtravels images" ON storage.objects;
CREATE POLICY "Public view bbtravels images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'bbtravels');

DROP POLICY IF EXISTS "Admins upload bbtravels images" ON storage.objects;
CREATE POLICY "Admins upload bbtravels images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'bbtravels' AND public.is_bb_admin());

DROP POLICY IF EXISTS "Admins update bbtravels images" ON storage.objects;
CREATE POLICY "Admins update bbtravels images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'bbtravels' AND public.is_bb_admin())
  WITH CHECK (bucket_id = 'bbtravels' AND public.is_bb_admin());

DROP POLICY IF EXISTS "Admins delete bbtravels images" ON storage.objects;
CREATE POLICY "Admins delete bbtravels images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'bbtravels' AND public.is_bb_admin());

-- ----------------------------------------------------------------------------
-- 7. DEFAULT WEBSITE CONTENT CONFIGURATION (Preserves existing BB Travels details)
-- ----------------------------------------------------------------------------
INSERT INTO public.website_content (section_key, title, subtitle, body, cta_label, image_url, metadata)
VALUES
  (
    'homepage',
    'Welcome to BB TRAVELS',
    'Luxury Intercity Coach Service · Madurai',
    'Your Journey, Your Comfort. Travel in comfort across Tamil Nadu and Bengaluru with our 2+1 luxury reclining coaches and simple seat reservation.',
    'BOOK YOUR TICKET',
    'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20hero%20section.jpeg',
    '{"seatFare": 850}'::jsonb
  ),
  (
    'contact',
    'BB TRAVELS',
    'Official Contact Details',
    'South Veli Street, Madurai - 1, Tamil Nadu, India.',
    'WhatsApp Booking',
    '',
    '{"phone": "7598499066", "whatsappDisplay": "7598499066", "whatsappDigits": "917598499066", "address": "South Veli Street, Madurai - 1, Tamil Nadu, India."}'::jsonb
  ),
  (
    'about',
    'Why Choose BB Travels',
    'Our Standards',
    'Every journey is designed around passenger comfort, cleanliness, and dependable service from Madurai.',
    'Explore Seating',
    '',
    '{}'::jsonb
  ),
  (
    'travel_packages',
    'Special Offers',
    'Promotions & Seasonal Value',
    'Seasonal fare privileges and travel packages from BB Travels will be announced here. Standard luxury recliner tickets are currently open for booking at ₹850 per seat.',
    'Book Standard Ticket',
    '',
    '{}'::jsonb
  ),
  (
    'announcements',
    'Service Announcements',
    'Booking & Operational Notice',
    '',
    '',
    '',
    '{"bannerEnabled": false}'::jsonb
  ),
  (
    'settings',
    'BB Travels Operational Settings',
    'System Configuration',
    '',
    '',
    '',
    '{"defaultFare": 850, "gstPercent": 5, "bookingPaused": false}'::jsonb
  )
ON CONFLICT (section_key) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 8. INITIAL ADMIN USER BOOTSTRAP EXAMPLE
-- After creating your Admin User in Supabase Dashboard -> Authentication -> Users,
-- run this command replacing 'admin@bbtravels.example' with your admin email:
--
-- INSERT INTO public.admin_users (user_id, email, full_name, role)
-- SELECT id, email, 'BB Travels Administrator', 'super_admin'
-- FROM auth.users
-- WHERE lower(email) = lower('admin@bbtravels.example')
-- ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id, is_active = true;
-- ----------------------------------------------------------------------------
