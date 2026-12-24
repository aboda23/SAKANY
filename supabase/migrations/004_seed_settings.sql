-- ============================================================================
-- SAKANY | سَكَني — Migration 004: Default Platform Settings (NO fake data!)
-- ============================================================================

INSERT INTO public.platform_settings (
  id,
  platform_name_ar,
  platform_name_en,
  whatsapp_number,
  support_phone,
  support_email,
  office_address,
  working_hours,
  default_commission_rate
)
VALUES (
  1,
  'سَكَني',
  'SAKANY',
  '201000000000',
  '+20 100 000 0000',
  'support@sakany.eg',
  'القاهرة، مصر',
  'السبت – الخميس، 10:00 صباحًا – 8:00 مساءً',
  10.00
)
ON CONFLICT (id) DO NOTHING;
