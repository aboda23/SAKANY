-- ============================================================================
-- SAKANY | سَكَني — Migration 003: Row Level Security (RLS) & Storage Policies
-- ============================================================================

-- Enable RLS on ALL 10 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartment_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. profiles (STRICT phone privacy: only self & super_admin can SELECT)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_self_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "profiles_update_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_self_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() OR public.is_super_admin())
  WITH CHECK (id = auth.uid() OR public.is_super_admin());

-- Direct profile insert blocked for clients (profiles created by auth trigger only)
DROP POLICY IF EXISTS "profiles_insert_admin_only" ON public.profiles;
CREATE POLICY "profiles_insert_admin_only"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "profiles_delete_admin_only" ON public.profiles;
CREATE POLICY "profiles_delete_admin_only"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 2. apartments
-- ----------------------------------------------------------------------------
-- Public / students read ONLY published listings.
-- Owners read their own listings. Admins read all.
DROP POLICY IF EXISTS "apartments_select_public" ON public.apartments;
CREATE POLICY "apartments_select_public"
  ON public.apartments FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    OR owner_id = auth.uid()
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "apartments_insert_owner_or_admin" ON public.apartments;
CREATE POLICY "apartments_insert_owner_or_admin"
  ON public.apartments FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_super_admin()
    OR (
      public.is_active_owner()
      AND owner_id = auth.uid()
      AND status IN ('draft', 'pending_review')
      AND is_featured = false
    )
  );

DROP POLICY IF EXISTS "apartments_update_owner_or_admin" ON public.apartments;
CREATE POLICY "apartments_update_owner_or_admin"
  ON public.apartments FOR UPDATE
  TO authenticated
  USING (
    public.is_super_admin()
    OR (public.is_active_owner() AND owner_id = auth.uid())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_owner() AND owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "apartments_delete_admin_or_owner_draft" ON public.apartments;
CREATE POLICY "apartments_delete_admin_or_owner_draft"
  ON public.apartments FOR DELETE
  TO authenticated
  USING (
    public.is_super_admin()
    OR (
      public.is_active_owner()
      AND owner_id = auth.uid()
      AND status IN ('draft', 'rejected')
    )
  );

-- ----------------------------------------------------------------------------
-- 3. apartment_images
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "apartment_images_select" ON public.apartment_images;
CREATE POLICY "apartment_images_select"
  ON public.apartment_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND (
          a.status = 'published'
          OR a.owner_id = auth.uid()
          OR public.is_super_admin()
        )
    )
  );

DROP POLICY IF EXISTS "apartment_images_insert" ON public.apartment_images;
CREATE POLICY "apartment_images_insert"
  ON public.apartment_images FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND a.owner_id = auth.uid()
        AND public.is_active_owner()
    )
  );

DROP POLICY IF EXISTS "apartment_images_update" ON public.apartment_images;
CREATE POLICY "apartment_images_update"
  ON public.apartment_images FOR UPDATE
  TO authenticated
  USING (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND a.owner_id = auth.uid()
        AND public.is_active_owner()
    )
  )
  WITH CHECK (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND a.owner_id = auth.uid()
        AND public.is_active_owner()
    )
  );

DROP POLICY IF EXISTS "apartment_images_delete" ON public.apartment_images;
CREATE POLICY "apartment_images_delete"
  ON public.apartment_images FOR DELETE
  TO authenticated
  USING (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND a.owner_id = auth.uid()
        AND public.is_active_owner()
    )
  );

-- ----------------------------------------------------------------------------
-- 4. rooms
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "rooms_select" ON public.rooms;
CREATE POLICY "rooms_select"
  ON public.rooms FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND (a.status = 'published' OR a.owner_id = auth.uid() OR public.is_super_admin())
    )
  );

DROP POLICY IF EXISTS "rooms_manage_owner_or_admin" ON public.rooms;
CREATE POLICY "rooms_manage_owner_or_admin"
  ON public.rooms FOR ALL
  TO authenticated
  USING (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id AND a.owner_id = auth.uid() AND public.is_active_owner()
    )
  )
  WITH CHECK (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id AND a.owner_id = auth.uid() AND public.is_active_owner()
    )
  );

-- ----------------------------------------------------------------------------
-- 5. beds
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "beds_select" ON public.beds;
CREATE POLICY "beds_select"
  ON public.beds FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id
        AND (a.status = 'published' OR a.owner_id = auth.uid() OR public.is_super_admin())
    )
  );

DROP POLICY IF EXISTS "beds_manage_owner_or_admin" ON public.beds;
CREATE POLICY "beds_manage_owner_or_admin"
  ON public.beds FOR ALL
  TO authenticated
  USING (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id AND a.owner_id = auth.uid() AND public.is_active_owner()
    )
  )
  WITH CHECK (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.apartments a
      WHERE a.id = apartment_id AND a.owner_id = auth.uid() AND public.is_active_owner()
    )
  );

-- ----------------------------------------------------------------------------
-- 6. contact_requests
-- Students see own requests; Admins see all; Owners use safe RPC get_owner_contact_requests()
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "contact_requests_select_student_or_admin" ON public.contact_requests;
CREATE POLICY "contact_requests_select_student_or_admin"
  ON public.contact_requests FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "contact_requests_insert_student" ON public.contact_requests;
CREATE POLICY "contact_requests_insert_student"
  ON public.contact_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_student() AND student_id = auth.uid())
  );

DROP POLICY IF EXISTS "contact_requests_update_admin_only" ON public.contact_requests;
CREATE POLICY "contact_requests_update_admin_only"
  ON public.contact_requests FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "contact_requests_delete_admin_only" ON public.contact_requests;
CREATE POLICY "contact_requests_delete_admin_only"
  ON public.contact_requests FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 7. bookings
-- Students see own bookings; Admins manage all; Owners use safe RPC get_owner_bookings()
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "bookings_select_student_or_admin" ON public.bookings;
CREATE POLICY "bookings_select_student_or_admin"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "bookings_manage_admin_only" ON public.bookings;
CREATE POLICY "bookings_manage_admin_only"
  ON public.bookings FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 8. payments
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "payments_select_payer_or_admin" ON public.payments;
CREATE POLICY "payments_select_payer_or_admin"
  ON public.payments FOR SELECT
  TO authenticated
  USING (payer_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "payments_manage_admin_only" ON public.payments;
CREATE POLICY "payments_manage_admin_only"
  ON public.payments FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 9. admin_logs (strictly Super Admin only, append-only)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "admin_logs_select_admin" ON public.admin_logs;
CREATE POLICY "admin_logs_select_admin"
  ON public.admin_logs FOR SELECT
  TO authenticated
  USING (public.is_super_admin());

DROP POLICY IF EXISTS "admin_logs_insert_admin" ON public.admin_logs;
CREATE POLICY "admin_logs_insert_admin"
  ON public.admin_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 10. platform_settings
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "platform_settings_select_admin" ON public.platform_settings;
CREATE POLICY "platform_settings_select_admin"
  ON public.platform_settings FOR SELECT
  TO authenticated
  USING (public.is_super_admin());

DROP POLICY IF EXISTS "platform_settings_update_admin" ON public.platform_settings;
CREATE POLICY "platform_settings_update_admin"
  ON public.platform_settings FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "platform_settings_insert_admin" ON public.platform_settings;
CREATE POLICY "platform_settings_insert_admin"
  ON public.platform_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- Supabase Storage Bucket: apartment-images
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'apartment-images',
  'apartment-images',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_apt_images_public_read" ON storage.objects;
CREATE POLICY "storage_apt_images_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'apartment-images');

DROP POLICY IF EXISTS "storage_apt_images_owner_upload" ON storage.objects;
CREATE POLICY "storage_apt_images_owner_upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'apartment-images'
    AND (
      public.is_super_admin()
      OR (
        public.is_active_owner()
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );

DROP POLICY IF EXISTS "storage_apt_images_owner_delete" ON storage.objects;
CREATE POLICY "storage_apt_images_owner_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'apartment-images'
    AND (
      public.is_super_admin()
      OR (
        public.is_active_owner()
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );
