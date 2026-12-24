-- ============================================================================
-- SAKANY | سَكَني — Migration 001: Core Schema, Enums, Sequences, Tables
-- Run this first in Supabase SQL Editor or via `supabase db push`
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('student', 'owner', 'super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.gender_type AS ENUM ('male', 'female');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.gender_preference AS ENUM ('male', 'female', 'any');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.account_status AS ENUM ('active', 'suspended', 'deactivated');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.accommodation_type AS ENUM (
    'full_apartment',
    'private_room',
    'shared_room',
    'individual_bed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.rental_duration AS ENUM ('daily', 'monthly', 'academic_term');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.pricing_unit AS ENUM ('apartment', 'room', 'bed', 'person');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_status AS ENUM (
    'draft',
    'pending_review',
    'published',
    'rejected',
    'paused',
    'rented'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.review_feedback_type AS ENUM ('none', 'rejected', 'edits_requested');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.contact_request_status AS ENUM (
    'new',
    'contacted_student',
    'contacted_owner',
    'viewing_scheduled',
    'converted',
    'closed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_type AS ENUM ('commission', 'deposit', 'rent', 'refund');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- Sequences for human-readable IDs
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.owner_code_seq START 1;
CREATE SEQUENCE IF NOT EXISTS public.student_code_seq START 1;
CREATE SEQUENCE IF NOT EXISTS public.admin_code_seq START 1;
CREATE SEQUENCE IF NOT EXISTS public.apartment_code_seq START 1001;
CREATE SEQUENCE IF NOT EXISTS public.contact_request_code_seq START 1001;
CREATE SEQUENCE IF NOT EXISTS public.booking_code_seq START 1001;
CREATE SEQUENCE IF NOT EXISTS public.payment_code_seq START 1001;

-- ----------------------------------------------------------------------------
-- 1. profiles (linked 1:1 to auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_code text UNIQUE NOT NULL,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 8),
  email text,
  gender public.gender_type NOT NULL,
  role public.user_role NOT NULL DEFAULT 'student',
  account_status public.account_status NOT NULL DEFAULT 'active',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(account_status);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);

-- ----------------------------------------------------------------------------
-- 2. apartments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.apartments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  apartment_code text UNIQUE NOT NULL,
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(trim(title)) >= 4),
  city text NOT NULL CHECK (char_length(trim(city)) >= 2),
  district text NOT NULL CHECK (char_length(trim(district)) >= 2),
  approximate_location text NOT NULL CHECK (char_length(trim(approximate_location)) >= 3),
  description text NOT NULL CHECK (char_length(trim(description)) >= 15),
  accommodation_type public.accommodation_type NOT NULL,
  gender_preference public.gender_preference NOT NULL DEFAULT 'any',
  rooms_count integer NOT NULL CHECK (rooms_count >= 1 AND rooms_count <= 50),
  total_capacity integer NOT NULL CHECK (total_capacity >= 1 AND total_capacity <= 100),
  current_occupants integer NOT NULL DEFAULT 0 CHECK (current_occupants >= 0),
  available_places integer GENERATED ALWAYS AS (GREATEST(total_capacity - current_occupants, 0)) STORED,
  beds_count integer NOT NULL DEFAULT 1 CHECK (beds_count >= 1 AND beds_count <= 100),
  amenities text[] NOT NULL DEFAULT '{}'::text[],
  rental_price numeric(12, 2) NOT NULL CHECK (rental_price > 0),
  rental_duration public.rental_duration NOT NULL,
  pricing_unit public.pricing_unit NOT NULL,
  status public.listing_status NOT NULL DEFAULT 'pending_review',
  review_feedback_type public.review_feedback_type NOT NULL DEFAULT 'none',
  rejection_reason text,
  requested_edits text,
  admin_notes text,
  is_featured boolean NOT NULL DEFAULT false,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_occupants_within_capacity CHECK (current_occupants <= total_capacity)
);

CREATE INDEX IF NOT EXISTS idx_apartments_owner ON public.apartments(owner_id);
CREATE INDEX IF NOT EXISTS idx_apartments_status ON public.apartments(status);
CREATE INDEX IF NOT EXISTS idx_apartments_city_district ON public.apartments(city, district);
CREATE INDEX IF NOT EXISTS idx_apartments_type ON public.apartments(accommodation_type);
CREATE INDEX IF NOT EXISTS idx_apartments_duration ON public.apartments(rental_duration);
CREATE INDEX IF NOT EXISTS idx_apartments_price ON public.apartments(rental_price);
CREATE INDEX IF NOT EXISTS idx_apartments_featured ON public.apartments(is_featured) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_apartments_published_at ON public.apartments(published_at DESC) WHERE status = 'published';

-- ----------------------------------------------------------------------------
-- 3. apartment_images
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.apartment_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  apartment_id uuid NOT NULL REFERENCES public.apartments(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  public_url text NOT NULL,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_apartment_images_apt ON public.apartment_images(apartment_id, sort_order);

-- ----------------------------------------------------------------------------
-- 4. rooms
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  apartment_id uuid NOT NULL REFERENCES public.apartments(id) ON DELETE CASCADE,
  room_label text NOT NULL CHECK (char_length(trim(room_label)) >= 1),
  room_type text NOT NULL DEFAULT 'private',
  capacity integer NOT NULL CHECK (capacity >= 1 AND capacity <= 20),
  current_occupants integer NOT NULL DEFAULT 0 CHECK (current_occupants >= 0),
  price_override numeric(12, 2) CHECK (price_override IS NULL OR price_override > 0),
  is_available boolean NOT NULL DEFAULT true,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_room_occupants_within_capacity CHECK (current_occupants <= capacity)
);

CREATE INDEX IF NOT EXISTS idx_rooms_apartment ON public.rooms(apartment_id);

-- ----------------------------------------------------------------------------
-- 5. beds
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.beds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  apartment_id uuid NOT NULL REFERENCES public.apartments(id) ON DELETE CASCADE,
  bed_label text NOT NULL CHECK (char_length(trim(bed_label)) >= 1),
  is_occupied boolean NOT NULL DEFAULT false,
  price_override numeric(12, 2) CHECK (price_override IS NULL OR price_override > 0),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_beds_room ON public.beds(room_id);
CREATE INDEX IF NOT EXISTS idx_beds_apartment ON public.beds(apartment_id);

-- ----------------------------------------------------------------------------
-- 6. contact_requests
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_code text UNIQUE NOT NULL,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  apartment_id uuid NOT NULL REFERENCES public.apartments(id) ON DELETE RESTRICT,
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  message text,
  preferred_move_in date,
  status public.contact_request_status NOT NULL DEFAULT 'new',
  whatsapp_opened_at timestamptz,
  admin_notes text,
  handled_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_requests_student ON public.contact_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_contact_requests_owner ON public.contact_requests(owner_id);
CREATE INDEX IF NOT EXISTS idx_contact_requests_apt ON public.contact_requests(apartment_id);
CREATE INDEX IF NOT EXISTS idx_contact_requests_status ON public.contact_requests(status);
CREATE INDEX IF NOT EXISTS idx_contact_requests_created_at ON public.contact_requests(created_at DESC);

-- ----------------------------------------------------------------------------
-- 7. bookings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code text UNIQUE NOT NULL,
  contact_request_id uuid REFERENCES public.contact_requests(id) ON DELETE SET NULL,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  apartment_id uuid NOT NULL REFERENCES public.apartments(id) ON DELETE RESTRICT,
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  room_id uuid REFERENCES public.rooms(id) ON DELETE SET NULL,
  bed_id uuid REFERENCES public.beds(id) ON DELETE SET NULL,
  start_date date NOT NULL,
  end_date date,
  agreed_price numeric(12, 2) NOT NULL CHECK (agreed_price >= 0),
  rental_duration public.rental_duration NOT NULL,
  commission_rate numeric(5, 2) NOT NULL DEFAULT 0 CHECK (commission_rate >= 0 AND commission_rate <= 100),
  commission_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (commission_amount >= 0),
  status public.booking_status NOT NULL DEFAULT 'pending',
  notes text,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_booking_dates CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_bookings_student ON public.bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_owner ON public.bookings(owner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_apartment ON public.bookings(apartment_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);

-- ----------------------------------------------------------------------------
-- 8. payments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_code text UNIQUE NOT NULL,
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  payer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  payment_type public.payment_type NOT NULL DEFAULT 'commission',
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'EGP',
  method text,
  reference_number text,
  status public.payment_status NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  recorded_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_payer ON public.payments(payer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON public.payments(created_at DESC);

-- ----------------------------------------------------------------------------
-- 9. admin_logs (immutable audit log)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  entity_code text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_logs_actor ON public.admin_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_entity ON public.admin_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON public.admin_logs(created_at DESC);

-- ----------------------------------------------------------------------------
-- 10. platform_settings (singleton row id = 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  platform_name_ar text NOT NULL DEFAULT 'سَكَني',
  platform_name_en text NOT NULL DEFAULT 'SAKANY',
  whatsapp_number text NOT NULL DEFAULT '201000000000',
  support_phone text,
  support_email text,
  office_address text,
  working_hours text DEFAULT 'السبت – الخميس، 10:00 صباحًا – 8:00 مساءً',
  default_commission_rate numeric(5, 2) NOT NULL DEFAULT 10.00 CHECK (default_commission_rate >= 0 AND default_commission_rate <= 100),
  facebook_url text,
  instagram_url text,
  linkedin_url text,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
