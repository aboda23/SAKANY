-- ============================================================================
-- SAKANY | سَكَني — Secure Initial Super Admin Promotion Script
-- ============================================================================
-- IMPORTANT:
-- 1. NEVER expose the Supabase Service Role Key in frontend code.
-- 2. First create your admin account normally via Supabase Dashboard:
--    Authentication -> Users -> Add user (email + strong password, Auto Confirm).
-- 3. Then copy that user's email below and run this script ONCE in the
--    Supabase SQL Editor (which runs as trusted postgres role).
-- ============================================================================

DO $$
DECLARE
  v_admin_email text := 'admin@sakany.eg'; -- <-- Replace with your real admin email
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE lower(email) = lower(v_admin_email)
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No auth user found with email: %. Create the user in Authentication -> Users first.', v_admin_email;
  END IF;

  UPDATE public.profiles
  SET
    role = 'super_admin',
    account_status = 'active',
    user_code = CASE
      WHEN user_code LIKE 'ADM-%' THEN user_code
      ELSE public.generate_user_code('super_admin')
    END
  WHERE id = v_user_id;

  IF NOT FOUND THEN
    INSERT INTO public.profiles (id, user_code, full_name, phone, email, gender, role, account_status)
    VALUES (
      v_user_id,
      public.generate_user_code('super_admin'),
      'إدارة سَكَني',
      '201000000000',
      v_admin_email,
      'male',
      'super_admin',
      'active'
    );
  END IF;

  INSERT INTO public.admin_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (
    v_user_id,
    'super_admin_initialized',
    'profile',
    v_user_id,
    jsonb_build_object('email', v_admin_email)
  );

  RAISE NOTICE 'Super Admin promoted successfully for user_id=%', v_user_id;
END $$;
