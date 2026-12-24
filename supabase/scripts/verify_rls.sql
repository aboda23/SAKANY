-- ============================================================================
-- SAKANY | سَكَني — RLS & Security Verification Queries
-- Run after creating test Student, Owner 1, Owner 2, and Super Admin accounts.
-- ============================================================================

-- 1. Confirm RLS is enabled on all 10 public tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. Confirm public_apartments view exposes NO phone, email, or owner personal name
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'public_apartments'
ORDER BY ordinal_position;

-- 3. Confirm public_apartments returns ONLY published listings
SELECT apartment_code, status, owner_code
FROM public.public_apartments
WHERE status <> 'published';
-- Expected: 0 rows

-- 4. Confirm handle_new_user never grants super_admin role
SELECT prosrc
FROM pg_proc
WHERE proname = 'handle_new_user'
  AND pronamespace = 'public'::regnamespace;

-- 5. Confirm all triggers exist on core tables
SELECT event_object_table, trigger_name
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- 6. Confirm Storage bucket is configured with size & MIME limits
SELECT id, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id = 'apartment-images';
