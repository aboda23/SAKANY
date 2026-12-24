-- ============================================================================
-- SAKANY | سَكَني — Optional Demo Seed SQL (For Live Supabase Testing ONLY)
-- ============================================================================
-- Create these 3 users first in Supabase Authentication -> Users (Auto Confirm):
--   1. student@sakany.eg   (metadata: {"role":"student","full_name":"أحمد محمود حسن","phone":"01012345678","gender":"male"})
--   2. owner@sakany.eg     (metadata: {"role":"owner","full_name":"محمد طارق السيد","phone":"01123456789","gender":"male"})
--   3. admin@sakany.eg     (promote using supabase/scripts/create_super_admin.sql)
-- Then run this script ONCE in Supabase SQL Editor to seed 2 sample apartments.
-- ============================================================================

DO $$
DECLARE
  v_owner_id uuid;
  v_admin_id uuid;
  v_apt1_id uuid;
  v_apt2_id uuid;
BEGIN
  SELECT id INTO v_owner_id FROM public.profiles WHERE lower(email) = 'owner@sakany.eg' LIMIT 1;
  SELECT id INTO v_admin_id FROM public.profiles WHERE lower(email) = 'admin@sakany.eg' LIMIT 1;

  IF v_owner_id IS NULL THEN
    RAISE EXCEPTION 'Create owner@sakany.eg first in Authentication -> Users';
  END IF;

  INSERT INTO public.apartments (
    owner_id, title, city, district, approximate_location, description,
    accommodation_type, gender_preference, rooms_count, total_capacity,
    current_occupants, beds_count, amenities, rental_price, rental_duration,
    pricing_unit, status, is_featured, reviewed_by, reviewed_at, published_at
  ) VALUES (
    v_owner_id,
    'شقة طلابية مفروشة بالكامل قريبة من جامعة القاهرة',
    'الجيزة',
    'الدقي',
    'بالقرب من محطة مترو الدقي، 8 دقائق من جامعة القاهرة',
    'شقة حديثة ومشرقة بالدور الرابع (يوجد مصعد)، تشطيب ممتاز وتهوية طبيعية ممتازة. الشقة مجهزة بالكامل بالمفروشات والأجهزة الكهربائية وواي فاي سريع.',
    'full_apartment', 'male', 3, 4, 1, 4,
    ARRAY['wifi','ac','elevator','washing_machine','fridge','stove','water_heater','furnished','study_desk','near_metro','near_university'],
    2800, 'monthly', 'bed', 'published', true, v_admin_id, now(), now()
  ) RETURNING id INTO v_apt1_id;

  INSERT INTO public.apartments (
    owner_id, title, city, district, approximate_location, description,
    accommodation_type, gender_preference, rooms_count, total_capacity,
    current_occupants, beds_count, amenities, rental_price, rental_duration,
    pricing_unit, status, is_featured, reviewed_by, reviewed_at, published_at
  ) VALUES (
    v_owner_id,
    'غرفة فردية هادئة ومجهزة للمذاكرة في مدينة نصر',
    'القاهرة',
    'مدينة نصر',
    'بالقرب من جامعة الأزهر وشارع عباس العقاد',
    'غرفة فردية واسعة بإضاءة طبيعية ممتازة داخل شقة هادئة ومنظمة، تضم سريرًا مريحًا ومكتب مذاكرة وخزانة ملابس وتكييف.',
    'private_room', 'male', 2, 2, 0, 2,
    ARRAY['wifi','ac','furnished','study_desk','balcony','washing_machine','fridge','near_university','security'],
    4200, 'monthly', 'room', 'published', false, v_admin_id, now(), now()
  ) RETURNING id INTO v_apt2_id;

  INSERT INTO public.apartment_images (apartment_id, storage_path, public_url, alt_text, sort_order, is_primary)
  VALUES
    (v_apt1_id, 'demo/hero-apartment.jpg', '/images/hero-apartment.jpg', 'صالة الشقة المفروشة في الدقي', 0, true),
    (v_apt1_id, 'demo/owner-interior.jpg', '/images/owner-interior.jpg', 'إحدى غرف النوم والمذاكرة', 1, false),
    (v_apt2_id, 'demo/owner-interior.jpg', '/images/owner-interior.jpg', 'غرفة فردية مجهزة في مدينة نصر', 0, true),
    (v_apt2_id, 'demo/hero-apartment.jpg', '/images/hero-apartment.jpg', 'منطقة المعيشة المشتركة', 1, false);
END $$;
