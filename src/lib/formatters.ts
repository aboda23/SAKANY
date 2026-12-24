import type { PricingUnit, RentalDuration } from '../types/database';
import { PRICING_UNIT_LABELS, RENTAL_DURATION_LABELS } from './constants';

export function formatEGP(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
  return `${formatted} ج.م`;
}

export function formatPricePeriod(
  price: number,
  duration: RentalDuration,
  unit: PricingUnit
): string {
  return `${formatEGP(price)} / ${RENTAL_DURATION_LABELS[duration]} (${PRICING_UNIT_LABELS[unit]})`;
}

export function formatArabicDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatArabicDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function sanitizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('01') && digits.length === 11) {
    return `2${digits}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits || '201000000000';
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const cleanNumber = sanitizeWhatsAppNumber(phone);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildListingWhatsAppMessage(params: {
  requestCode: string;
  apartmentCode: string;
  title: string;
  city: string;
  district: string;
  price: number;
  duration: RentalDuration;
  unit: PricingUnit;
  studentName?: string;
  preferredMoveIn?: string | null;
  note?: string | null;
}): string {
  const lines = [
    'مرحبًا إدارة سَكَني،',
    `أرغب في الاستفسار والتنسيق بخصوص السكن التالي:`,
    `• رقم الطلب: ${params.requestCode}`,
    `• رقم الإعلان: ${params.apartmentCode}`,
    `• العنوان: ${params.title}`,
    `• الموقع: ${params.city} — ${params.district}`,
    `• السعر المعلن: ${formatPricePeriod(params.price, params.duration, params.unit)}`,
  ];

  if (params.studentName) {
    lines.push(`• اسم الطالب: ${params.studentName}`);
  }
  if (params.preferredMoveIn) {
    lines.push(`• تاريخ الانتقال المفضّل: ${params.preferredMoveIn}`);
  }
  if (params.note?.trim()) {
    lines.push(`• ملاحظات: ${params.note.trim()}`);
  }

  return lines.join('\n');
}

export function translateAuthOrDbError(error: unknown): string {
  if (!error) return 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.';
  const message =
    typeof error === 'string'
      ? error
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : '';

  const lower = message.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('email not confirmed')) {
    return 'يرجى تأكيد بريدك الإلكتروني أولًا من الرسالة المرسلة إليك.';
  }
  if (lower.includes('user already registered')) {
    return 'هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول.';
  }
  if (lower.includes('password should be at least')) {
    return 'كلمة المرور يجب ألا تقل عن 6 أحرف.';
  }
  if (lower.includes('row-level security') || lower.includes('unauthorized')) {
    return 'ليست لديك صلاحية لتنفيذ هذا الإجراء.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'تعذّر الاتصال بالخادم. تأكد من الاتصال بالإنترنت وإعدادات Supabase.';
  }
  if (lower.includes('cannot modify account role')) {
    return 'لا يمكن تعديل نوع الحساب من الواجهة.';
  }
  if (lower.includes('only active owners can create listings')) {
    return 'إضافة الإعلانات متاحة فقط لحسابات الملاك والوسطاء النشطة.';
  }
  if (lower.includes('only active students can submit contact requests')) {
    return 'إرسال طلبات التواصل متاح فقط لحسابات الطلاب النشطة.';
  }

  return message || 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.';
}

export function getPrimaryImage(
  images?: { public_url: string; is_primary?: boolean; sort_order?: number }[]
): string | null {
  if (!images || images.length === 0) return null;
  const primary = images.find((img) => img.is_primary);
  return primary?.public_url || images[0]?.public_url || null;
}
