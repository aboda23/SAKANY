# سَكَني | SAKANY — منصة السكن الجامعي في مصر

منصة ويب متكاملة باللغة العربية (RTL) للربط بين الطلاب الباحثين عن سكن جامعي وأصحاب الشقق/الوسطاء، مع لوحة إدارة عليا (Super Admin) لمراجعة الإعلانات والموافقة عليها وإدارة المستخدمين والطلبات والحجوزات والعمولات.

## التقنيات المستخدمة
- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS + React Router + Lucide React + Zod
- **Backend (وحيد):** Supabase (Authentication, PostgreSQL, Storage, Row Level Security)

## 1. إعداد مشروع Supabase

1. أنشئ مشروعًا جديدًا على [Supabase](https://supabase.com).
2. افتح **SQL Editor** ونفّذ ملفات الترحيل بالترتيب التالي:
   1. `supabase/migrations/001_schema.sql` — إنشاء الجداول العشرة والـ Enums والـ Sequences والفهارس.
   2. `supabase/migrations/002_functions_triggers.sql` — الدوال الأمنية، الـ Triggers، العرض العام الآمن `public_apartments`، ودوال التحليلات والمراجعة.
   3. `supabase/migrations/003_rls_policies.sql` — سياسات Row Level Security على جميع الجداول العشرة وـ Storage bucket `apartment-images`.
   4. `supabase/migrations/004_seed_settings.sql` — إعدادات المنصة الافتراضية (بدون أي بيانات وهمية).

## 2. تفعيل حساب الإدارة العليا (Super Admin) بأمان

> **مهم أمنيًا:** لا تضع أبدًا `SERVICE_ROLE_KEY` في كود الواجهة الأمامية أو في ملف `.env`.

1. من لوحة Supabase: **Authentication → Users → Add user** وأنشئ حسابك الإداري ببريد إلكتروني وكلمة مرور قوية مع تفعيل **Auto Confirm User**.
2. افتح ملف `supabase/scripts/create_super_admin.sql` واستبدل `admin@sakany.eg` ببريدك الفعلي.
3. نفّذ السكربت مرة واحدة داخل **Supabase SQL Editor**.

## 3. ربط الواجهة الأمامية

1. انسخ `.env.example` إلى `.env`:
   ```bash
   cp .env.example .env
   ```
2. ضع القيم التالية من **Project Settings → API**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (المفتاح العام `anon` فقط)
   - `VITE_DEFAULT_WHATSAPP_NUMBER` (رقم احتياطي بصيغة دولية مثل `201012345678`)
3. شغّل المشروع:
   ```bash
   npm install
   npm run dev
   ```

## 4. الجداول العشرة
`profiles`, `apartments`, `apartment_images`, `rooms`, `beds`, `contact_requests`, `bookings`, `payments`, `admin_logs`, `platform_settings`

## 5. قائمة التحقق الأمني والوظيفي (Verification Checklist)
يمكنك تنفيذ `supabase/scripts/verify_rls.sql` في SQL Editor للتأكد من:
- [ ] تفعيل RLS على جميع الجداول العشرة.
- [ ] عدم ظهور `phone` أو `email` داخل `public_apartments`.
- [ ] تسجيل الطالب وإنشاء كود `STU-XXX` بدون طلب رقم قومي أو كارنيه جامعة.
- [ ] تسجيل المالك وإنشاء كود `OWN-XXX`.
- [ ] إضافة إعلان من المالك -> يُحفظ بحالة `pending_review` ويختفي من المتجر العام.
- [ ] مراجعة الإعلان من Super Admin -> قبول / رفض مع سبب / طلب تعديلات.
- [ ] بعد القبول يصبح بحالة `published` ويظهر للطلاب.
- [ ] عدم قدرة مالك على تعديل إعلان مالك آخر.
- [ ] عدم قدرة الطالب على دخول `/admin` أو `/owner`.
- [ ] بقاء أرقام الهواتف مخفية بين الطالب والمالك، وظهورها فقط للمدير العام.
