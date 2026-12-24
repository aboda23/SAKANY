import type {
  AccommodationType,
  AccountStatus,
  BookingStatus,
  ContactRequestStatus,
  GenderPreference,
  GenderType,
  ListingStatus,
  PaymentStatus,
  PaymentType,
  PricingUnit,
  RentalDuration,
  UserRole,
} from '../types/database';

export const EGYPT_CITIES: Record<string, string[]> = {
  القاهرة: [
    'مدينة نصر',
    'مصر الجديدة',
    'المعادي',
    'التجمع الخامس',
    'الزمالك',
    'شبرا',
    'عين شمس',
    'العباسية',
    'المقطم',
    'حلوان',
    'المنيل',
    'وسط البلد',
    'الشروق',
    'الرحاب',
    'مدينة بدر',
  ],
  الجيزة: [
    'الدقي',
    'المهندسين',
    'فيصل',
    'الهرم',
    'العجوزة',
    '6 أكتوبر',
    'الشيخ زايد',
    'إمبابة',
    'العمرانية',
    'حدائق الأهرام',
  ],
  الإسكندرية: [
    'سموحة',
    'سيدي جابر',
    'محرم بك',
    'الأزاريطة',
    'الشاطبي',
    'لوران',
    'جليم',
    'ميامي',
    'المنتزه',
    'العجمي',
  ],
  المنصورة: ['حي الجامعة', 'المشاية', 'توريل', 'جديلة', 'طلخا', 'الترعة'],
  طنطا: ['شارع البحر', 'النادي', 'الاستاد', 'الجامعة', 'سيجر'],
  أسيوط: ['شارع الجامعة', 'الجمهورية', 'الوليدية', 'فريال', 'الأزهر'],
  الزقازيق: ['القومية', 'فلل الجامعة', 'الغشام', 'المنتزه'],
  'بني سويف': ['شرق النيل', 'صلاح سالم', 'الأباصيري', 'حوض الدلالة'],
  المنيا: ['أرض سلطان', 'عدنان المالكي', 'طريق مصر أسوان', 'الجامعة'],
  'شبين الكوم': ['البر الشرقي', 'شارع باريس', 'الجامعة', 'مجمع الكليات'],
  الإسماعيلية: ['الشيخ زايد', 'خامس', 'السلطان حسين', 'الجامعة', 'القنطرة شرق'],
  سيناء: ['القنطرة شرق', 'العريش', 'رأس سدر', 'الطور', 'شرم الشيخ', 'بئر العبد'],
  بنها: ['الفلل', 'بنها الجديدة', 'الأهرام', 'المنشية'],
  الفيوم: ['دلة', 'المسلة', 'كيمان فارس', 'الجامعة'],
  سوهاج: ['مدينة ناصر', 'الشهيد', 'سوهاج الجديدة', 'شارع 15'],
  دمياط: ['دمياط الجديدة', 'رأس البر', 'شارع الوزير'],
};

export const CITY_LIST = Object.keys(EGYPT_CITIES);

export const ACCOMMODATION_TYPE_LABELS: Record<AccommodationType, string> = {
  full_apartment: 'شقة كاملة',
  private_room: 'غرفة فردية',
  shared_room: 'غرفة مشتركة',
  individual_bed: 'سرير فردي',
};

export const RENTAL_DURATION_LABELS: Record<RentalDuration, string> = {
  daily: 'يومي',
  monthly: 'شهري',
  academic_term: 'ترم دراسي',
};

export const PRICING_UNIT_LABELS: Record<PricingUnit, string> = {
  apartment: 'للشقة',
  room: 'للغرفة',
  bed: 'للسرير',
  person: 'للفرد',
};

export const GENDER_LABELS: Record<GenderType, string> = {
  male: 'ذكر',
  female: 'أنثى',
};

export const GENDER_PREFERENCE_LABELS: Record<GenderPreference, string> = {
  male: 'طلاب (بنين)',
  female: 'طالبات (بنات)',
  any: 'غير محدد',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'طالب',
  owner: 'مالك / وسيط',
  super_admin: 'إدارة عليا',
};

export const ACCOUNT_STATUS_META: Record<
  AccountStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  active: { label: 'نشط', tone: 'success' },
  suspended: { label: 'موقوف مؤقتًا', tone: 'warning' },
  deactivated: { label: 'معطّل', tone: 'danger' },
};

export const LISTING_STATUS_META: Record<
  ListingStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }
> = {
  draft: { label: 'مسودة', tone: 'neutral' },
  pending_review: { label: 'قيد المراجعة', tone: 'warning' },
  published: { label: 'منشور', tone: 'success' },
  rejected: { label: 'مرفوض', tone: 'danger' },
  paused: { label: 'متوقف مؤقتًا', tone: 'info' },
  rented: { label: 'مؤجر بالكامل', tone: 'neutral' },
};

export const CONTACT_REQUEST_STATUS_META: Record<
  ContactRequestStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }
> = {
  new: { label: 'طلب جديد', tone: 'warning' },
  contacted_student: { label: 'تم التواصل مع الطالب', tone: 'info' },
  contacted_owner: { label: 'تم التواصل مع المالك', tone: 'info' },
  viewing_scheduled: { label: 'تم تحديد موعد معاينة', tone: 'info' },
  converted: { label: 'تم التحويل لحجز', tone: 'success' },
  closed: { label: 'مغلق', tone: 'neutral' },
};

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }
> = {
  pending: { label: 'قيد التأكيد', tone: 'warning' },
  confirmed: { label: 'مؤكد', tone: 'info' },
  completed: { label: 'مكتمل', tone: 'success' },
  cancelled: { label: 'ملغى', tone: 'danger' },
};

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  commission: 'عمولة منصة',
  deposit: 'عربون / تأمين',
  rent: 'قيمة إيجار',
  refund: 'استرداد',
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  pending: { label: 'معلق', tone: 'warning' },
  paid: { label: 'مدفوع', tone: 'success' },
  failed: { label: 'فشل', tone: 'danger' },
  refunded: { label: 'مسترد', tone: 'neutral' },
};

export const AMENITIES_OPTIONS: { id: string; label: string }[] = [
  { id: 'wifi', label: 'إنترنت واي فاي' },
  { id: 'ac', label: 'تكييف' },
  { id: 'elevator', label: 'مصعد (أسانسير)' },
  { id: 'washing_machine', label: 'غسالة ملابس' },
  { id: 'fridge', label: 'ثلاجة' },
  { id: 'stove', label: 'بوتاجاز ومطبخ مجهز' },
  { id: 'natural_gas', label: 'غاز طبيعي' },
  { id: 'water_heater', label: 'سخان مياه' },
  { id: 'furnished', label: 'مفروش بالكامل' },
  { id: 'study_desk', label: 'مكتب للمذاكرة' },
  { id: 'balcony', label: 'بلكونة' },
  { id: 'security', label: 'حراسة / بوابة مؤمّنة' },
  { id: 'near_metro', label: 'قريب من المترو' },
  { id: 'near_university', label: 'قريب من الجامعة' },
  { id: 'tv', label: 'شاشة تلفزيون' },
  { id: 'parking', label: 'جراج / ركنة' },
];

export const AMENITY_LABEL_MAP: Record<string, string> = Object.fromEntries(
  AMENITIES_OPTIONS.map((a) => [a.id, a.label])
);

export const ADMIN_ACTION_LABELS: Record<string, string> = {
  super_admin_initialized: 'تفعيل حساب الإدارة العليا',
  listing_approved: 'اعتماد ونشر إعلان',
  listing_rejected: 'رفض إعلان',
  listing_edits_requested: 'طلب تعديلات على إعلان',
  listing_created_by_admin: 'إضافة إعلان من الإدارة',
  listing_updated: 'تحديث بيانات إعلان',
  listing_deleted: 'حذف إعلان',
  listing_featured_toggled: 'تغيير تمييز إعلان',
  user_status_updated: 'تحديث حالة حساب مستخدم',
  contact_request_updated: 'تحديث حالة طلب تواصل',
  booking_created: 'إنشاء حجز جديد',
  booking_updated: 'تحديث حالة حجز',
  payment_recorded: 'تسجيل دفعة مالية',
  settings_updated: 'تحديث إعدادات المنصة',
};
