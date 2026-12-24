-- ============================================================================
-- SAKANY | سَكَني — Migration 002: Security Helpers, Triggers, Safe Views & RPCs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Role & Account Helper Functions (SECURITY DEFINER prevents RLS recursion)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'super_admin'
      AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'owner'
      AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_student()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'student'
      AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Helper: true when request comes from a client JWT (anon / authenticated),
-- false when run directly by postgres superuser / migration / service_role.
CREATE OR REPLACE FUNCTION public.is_client_request()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL AND current_setting('role', true) = 'authenticated';
$$;

-- ----------------------------------------------------------------------------
-- updated_at automatic timestamp trigger
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles', 'apartments', 'rooms', 'beds',
    'contact_requests', 'bookings', 'payments', 'platform_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- Code Generators
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_user_code(p_role public.user_role)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_role = 'owner' THEN
    RETURN 'OWN-' || lpad(nextval('public.owner_code_seq')::text, 3, '0');
  ELSIF p_role = 'super_admin' THEN
    RETURN 'ADM-' || lpad(nextval('public.admin_code_seq')::text, 3, '0');
  ELSE
    RETURN 'STU-' || lpad(nextval('public.student_code_seq')::text, 3, '0');
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_assign_apartment_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.apartment_code IS NULL OR trim(NEW.apartment_code) = '' THEN
    NEW.apartment_code := 'APT-' || nextval('public.apartment_code_seq')::text;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_apartments_code ON public.apartments;
CREATE TRIGGER trg_apartments_code
  BEFORE INSERT ON public.apartments
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_apartment_code();

CREATE OR REPLACE FUNCTION public.trg_assign_contact_request_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.request_code IS NULL OR trim(NEW.request_code) = '' THEN
    NEW.request_code := 'REQ-' || nextval('public.contact_request_code_seq')::text;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_contact_requests_code ON public.contact_requests;
CREATE TRIGGER trg_contact_requests_code
  BEFORE INSERT ON public.contact_requests
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_contact_request_code();

CREATE OR REPLACE FUNCTION public.trg_assign_booking_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.booking_code IS NULL OR trim(NEW.booking_code) = '' THEN
    NEW.booking_code := 'BKG-' || nextval('public.booking_code_seq')::text;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bookings_code ON public.bookings;
CREATE TRIGGER trg_bookings_code
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_booking_code();

CREATE OR REPLACE FUNCTION public.trg_assign_payment_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.payment_code IS NULL OR trim(NEW.payment_code) = '' THEN
    NEW.payment_code := 'PAY-' || nextval('public.payment_code_seq')::text;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_payments_code ON public.payments;
CREATE TRIGGER trg_payments_code
  BEFORE INSERT ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_payment_code();

-- ----------------------------------------------------------------------------
-- Auth Signup Handler (STRICTLY assigns ONLY 'student' or 'owner', NEVER admin!)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_requested_role text;
  v_safe_role public.user_role;
  v_gender_raw text;
  v_safe_gender public.gender_type;
  v_full_name text;
  v_phone text;
BEGIN
  v_requested_role := lower(coalesce(NEW.raw_user_meta_data ->> 'role', 'student'));
  -- SECURITY CRITICAL: Never allow self-registration as super_admin
  IF v_requested_role = 'owner' THEN
    v_safe_role := 'owner';
  ELSE
    v_safe_role := 'student';
  END IF;

  v_gender_raw := lower(coalesce(NEW.raw_user_meta_data ->> 'gender', 'male'));
  IF v_gender_raw = 'female' THEN
    v_safe_gender := 'female';
  ELSE
    v_safe_gender := 'male';
  END IF;

  v_full_name := nullif(trim(coalesce(NEW.raw_user_meta_data ->> 'full_name', '')), '');
  IF v_full_name IS NULL OR char_length(v_full_name) < 2 THEN
    v_full_name := split_part(coalesce(NEW.email, 'مستخدم سكني'), '@', 1);
  END IF;

  v_phone := nullif(trim(coalesce(NEW.raw_user_meta_data ->> 'phone', '')), '');
  IF v_phone IS NULL OR char_length(v_phone) < 8 THEN
    v_phone := '0000000000';
  END IF;

  INSERT INTO public.profiles (
    id, user_code, full_name, phone, email, gender, role, account_status
  )
  VALUES (
    NEW.id,
    public.generate_user_code(v_safe_role),
    v_full_name,
    v_phone,
    NEW.email,
    v_safe_gender,
    v_safe_role,
    'active'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Prevent Profile Privilege Escalation
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.is_client_request() AND NOT public.is_super_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Cannot modify account role';
    END IF;
    IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      RAISE EXCEPTION 'Cannot modify account status';
    END IF;
    IF NEW.user_code IS DISTINCT FROM OLD.user_code THEN
      RAISE EXCEPTION 'Cannot modify user code';
    END IF;
    IF NEW.admin_notes IS DISTINCT FROM OLD.admin_notes THEN
      RAISE EXCEPTION 'Cannot modify admin notes';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Cannot modify user id';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_no_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_no_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- ----------------------------------------------------------------------------
-- Enforce Apartment Listing Approval Workflow (CRITICAL)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_apartment_security()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Non-admin client requests are strictly governed
  IF public.is_client_request() AND NOT public.is_super_admin() THEN
    IF TG_OP = 'INSERT' THEN
      IF NOT public.is_active_owner() THEN
        RAISE EXCEPTION 'Only active owners can create listings';
      END IF;
      NEW.owner_id := auth.uid();
      -- Owners can ONLY save as draft or submit for review
      IF NEW.status NOT IN ('draft', 'pending_review') THEN
        NEW.status := 'pending_review';
      END IF;
      NEW.is_featured := false;
      NEW.review_feedback_type := 'none';
      NEW.rejection_reason := NULL;
      NEW.requested_edits := NULL;
      NEW.admin_notes := NULL;
      NEW.reviewed_by := NULL;
      NEW.reviewed_at := NULL;
      NEW.published_at := NULL;

    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.owner_id <> auth.uid() THEN
        RAISE EXCEPTION 'Cannot modify another owner listing';
      END IF;
      -- Immutable governance fields for owners
      NEW.owner_id := OLD.owner_id;
      NEW.apartment_code := OLD.apartment_code;
      NEW.is_featured := OLD.is_featured;
      NEW.admin_notes := OLD.admin_notes;
      NEW.reviewed_by := OLD.reviewed_by;
      NEW.reviewed_at := OLD.reviewed_at;
      NEW.published_at := OLD.published_at;
      NEW.rejection_reason := OLD.rejection_reason;
      NEW.requested_edits := OLD.requested_edits;
      NEW.review_feedback_type := OLD.review_feedback_type;

      -- Status transition rules for owners
      IF NEW.status IS DISTINCT FROM OLD.status THEN
        IF NEW.status = 'draft' AND OLD.status IN ('draft', 'rejected', 'pending_review') THEN
          NULL; -- allowed
        ELSIF NEW.status = 'pending_review' AND OLD.status IN ('draft', 'rejected', 'paused') THEN
          -- Resubmitting clears prior feedback type so admin reviews fresh
          NEW.review_feedback_type := 'none';
          NEW.rejection_reason := NULL;
          NEW.requested_edits := NULL;
        ELSIF NEW.status = 'paused' AND OLD.status = 'published' THEN
          NULL; -- owner can pause own published listing
        ELSIF NEW.status = 'published'
              AND OLD.status = 'paused'
              AND OLD.reviewed_at IS NOT NULL
              AND OLD.review_feedback_type = 'none' THEN
          NULL; -- owner can reactivate a previously approved paused listing
        ELSE
          RAISE EXCEPTION 'Unauthorized listing status transition';
        END IF;
      END IF;
    END IF;
  ELSE
    -- Super Admin or trusted server operation
    IF NEW.status = 'published' AND (TG_OP = 'INSERT' OR OLD.status <> 'published') THEN
      IF NEW.published_at IS NULL THEN
        NEW.published_at := now();
      END IF;
      IF NEW.reviewed_by IS NULL AND auth.uid() IS NOT NULL THEN
        NEW.reviewed_by := auth.uid();
      END IF;
      IF NEW.reviewed_at IS NULL THEN
        NEW.reviewed_at := now();
      END IF;
      NEW.review_feedback_type := 'none';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_apartments_security ON public.apartments;
CREATE TRIGGER trg_apartments_security
  BEFORE INSERT OR UPDATE ON public.apartments
  FOR EACH ROW EXECUTE FUNCTION public.enforce_apartment_security();

-- ----------------------------------------------------------------------------
-- Enforce Contact Request integrity (student submits, owner_id auto-derived)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_contact_request_integrity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_apt record;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT id, owner_id, status INTO v_apt
    FROM public.apartments
    WHERE id = NEW.apartment_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Apartment not found';
    END IF;

    -- Always bind owner_id from the authoritative apartments table
    NEW.owner_id := v_apt.owner_id;

    IF public.is_client_request() AND NOT public.is_super_admin() THEN
      IF NOT public.is_active_student() THEN
        RAISE EXCEPTION 'Only active students can submit contact requests';
      END IF;
      IF v_apt.status <> 'published' THEN
        RAISE EXCEPTION 'Contact requests are only allowed for published listings';
      END IF;
      NEW.student_id := auth.uid();
      NEW.status := 'new';
      NEW.admin_notes := NULL;
      NEW.handled_by := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_contact_requests_integrity ON public.contact_requests;
CREATE TRIGGER trg_contact_requests_integrity
  BEFORE INSERT ON public.contact_requests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_contact_request_integrity();

-- ----------------------------------------------------------------------------
-- Privacy-Safe Public Listings View (ZERO phone/email/name exposure!)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.public_apartments AS
SELECT
  a.id,
  a.apartment_code,
  a.title,
  a.city,
  a.district,
  a.approximate_location,
  a.description,
  a.accommodation_type,
  a.gender_preference,
  a.rooms_count,
  a.total_capacity,
  a.current_occupants,
  a.available_places,
  a.beds_count,
  a.amenities,
  a.rental_price,
  a.rental_duration,
  a.pricing_unit,
  a.status,
  a.is_featured,
  a.published_at,
  a.created_at,
  a.updated_at,
  p.user_code AS owner_code,
  COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', img.id,
          'public_url', img.public_url,
          'alt_text', img.alt_text,
          'sort_order', img.sort_order,
          'is_primary', img.is_primary
        )
        ORDER BY img.is_primary DESC, img.sort_order ASC, img.created_at ASC
      )
      FROM public.apartment_images img
      WHERE img.apartment_id = a.id
    ),
    '[]'::jsonb
  ) AS images
FROM public.apartments a
JOIN public.profiles p ON p.id = a.owner_id
WHERE a.status = 'published'
  AND p.account_status = 'active';

GRANT SELECT ON public.public_apartments TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- Public-safe Platform Settings View
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.public_platform_settings AS
SELECT
  id,
  platform_name_ar,
  platform_name_en,
  whatsapp_number,
  support_phone,
  support_email,
  office_address,
  working_hours,
  facebook_url,
  instagram_url,
  linkedin_url
FROM public.platform_settings
WHERE id = 1;

GRANT SELECT ON public.public_platform_settings TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- Owner Privacy-Safe RPCs (ZERO student phone/email/full_name exposed!)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_owner_contact_requests()
RETURNS TABLE (
  id uuid,
  request_code text,
  apartment_id uuid,
  apartment_code text,
  apartment_title text,
  student_gender public.gender_type,
  preferred_move_in date,
  status public.contact_request_status,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    cr.id,
    cr.request_code,
    cr.apartment_id,
    a.apartment_code,
    a.title AS apartment_title,
    s.gender AS student_gender,
    cr.preferred_move_in,
    cr.status,
    cr.created_at
  FROM public.contact_requests cr
  JOIN public.apartments a ON a.id = cr.apartment_id
  JOIN public.profiles s ON s.id = cr.student_id
  WHERE cr.owner_id = auth.uid()
    AND (public.is_active_owner() OR public.is_super_admin())
  ORDER BY cr.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_owner_bookings()
RETURNS TABLE (
  id uuid,
  booking_code text,
  apartment_id uuid,
  apartment_code text,
  apartment_title text,
  student_gender public.gender_type,
  start_date date,
  end_date date,
  agreed_price numeric,
  rental_duration public.rental_duration,
  commission_rate numeric,
  commission_amount numeric,
  status public.booking_status,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.booking_code,
    b.apartment_id,
    a.apartment_code,
    a.title AS apartment_title,
    s.gender AS student_gender,
    b.start_date,
    b.end_date,
    b.agreed_price,
    b.rental_duration,
    b.commission_rate,
    b.commission_amount,
    b.status,
    b.created_at
  FROM public.bookings b
  JOIN public.apartments a ON a.id = b.apartment_id
  JOIN public.profiles s ON s.id = b.student_id
  WHERE b.owner_id = auth.uid()
    AND (public.is_active_owner() OR public.is_super_admin())
  ORDER BY b.created_at DESC;
$$;

-- ----------------------------------------------------------------------------
-- Admin Dashboard Analytics RPC (100% live database counts — zero hardcoded!)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Super Admin access required';
  END IF;

  RETURN jsonb_build_object(
    'total_students', (SELECT count(*) FROM public.profiles WHERE role = 'student'),
    'total_owners', (SELECT count(*) FROM public.profiles WHERE role = 'owner'),
    'total_listings', (SELECT count(*) FROM public.apartments),
    'published_listings', (SELECT count(*) FROM public.apartments WHERE status = 'published'),
    'pending_approvals', (SELECT count(*) FROM public.apartments WHERE status = 'pending_review'),
    'rejected_listings', (SELECT count(*) FROM public.apartments WHERE status = 'rejected'),
    'contact_requests', (SELECT count(*) FROM public.contact_requests),
    'new_contact_requests', (SELECT count(*) FROM public.contact_requests WHERE status = 'new'),
    'completed_bookings', (SELECT count(*) FROM public.bookings WHERE status = 'completed'),
    'total_bookings', (SELECT count(*) FROM public.bookings),
    'total_commissions', COALESCE((SELECT sum(commission_amount) FROM public.bookings WHERE status IN ('confirmed', 'completed')), 0)
  );
END;
$$;

-- ----------------------------------------------------------------------------
-- Admin Review Listing RPC (Atomic approve / reject / request edits + audit log)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_review_listing(
  p_apartment_id uuid,
  p_decision text,
  p_note text DEFAULT NULL
)
RETURNS public.apartments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_apt public.apartments;
  v_action text;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Super Admin access required';
  END IF;

  IF p_decision = 'approve' THEN
    UPDATE public.apartments
    SET
      status = 'published',
      review_feedback_type = 'none',
      rejection_reason = NULL,
      requested_edits = NULL,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      published_at = COALESCE(published_at, now())
    WHERE id = p_apartment_id
    RETURNING * INTO v_apt;
    v_action := 'listing_approved';

  ELSIF p_decision = 'reject' THEN
    IF p_note IS NULL OR trim(p_note) = '' THEN
      RAISE EXCEPTION 'Rejection reason is required';
    END IF;
    UPDATE public.apartments
    SET
      status = 'rejected',
      review_feedback_type = 'rejected',
      rejection_reason = trim(p_note),
      requested_edits = NULL,
      reviewed_by = auth.uid(),
      reviewed_at = now()
    WHERE id = p_apartment_id
    RETURNING * INTO v_apt;
    v_action := 'listing_rejected';

  ELSIF p_decision = 'request_edits' THEN
    IF p_note IS NULL OR trim(p_note) = '' THEN
      RAISE EXCEPTION 'Requested edits note is required';
    END IF;
    UPDATE public.apartments
    SET
      status = 'draft',
      review_feedback_type = 'edits_requested',
      requested_edits = trim(p_note),
      rejection_reason = NULL,
      reviewed_by = auth.uid(),
      reviewed_at = now()
    WHERE id = p_apartment_id
    RETURNING * INTO v_apt;
    v_action := 'listing_edits_requested';

  ELSE
    RAISE EXCEPTION 'Invalid review decision: %', p_decision;
  END IF;

  IF v_apt.id IS NULL THEN
    RAISE EXCEPTION 'Apartment not found';
  END IF;

  INSERT INTO public.admin_logs (actor_id, action, entity_type, entity_id, entity_code, details)
  VALUES (
    auth.uid(),
    v_action,
    'apartment',
    v_apt.id,
    v_apt.apartment_code,
    jsonb_build_object('decision', p_decision, 'note', coalesce(p_note, ''))
  );

  RETURN v_apt;
END;
$$;

-- ----------------------------------------------------------------------------
-- Admin Log Helper RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_admin_action(
  p_action text,
  p_entity_type text,
  p_entity_id uuid DEFAULT NULL,
  p_entity_code text DEFAULT NULL,
  p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.admin_logs (actor_id, action, entity_type, entity_id, entity_code, details)
  VALUES (auth.uid(), p_action, p_entity_type, p_entity_id, p_entity_code, coalesce(p_details, '{}'::jsonb));
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_owner_contact_requests() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_owner_bookings() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_review_listing(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_admin_action(text, text, uuid, text, jsonb) TO authenticated;
