import { z } from 'zod';

const egyptPhoneRegex = /^(\+?20)?0?1[0125]\d{8}$/;

export const loginSchema = z.object({
  email: z.string().trim().email('يرجى إدخال بريد إلكتروني صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب ألا تقل عن 6 أحرف'),
});

export const registerSchema = z
  .object({
    role: z.enum(['student', 'owner'], {
      required_error: 'يرجى اختيار نوع الحساب',
    }),
    full_name: z
      .string()
      .trim()
      .min(3, 'الاسم الكامل يجب ألا يقل عن 3 أحرف')
      .max(100, 'الاسم طويل جدًا'),
    phone: z
      .string()
      .trim()
      .regex(egyptPhoneRegex, 'يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678)'),
    gender: z.enum(['male', 'female'], {
      required_error: 'يرجى تحديد النوع',
    }),
    email: z.string().trim().email('يرجى إدخال بريد إلكتروني صحيح'),
    password: z.string().min(6, 'كلمة المرور يجب ألا تقل عن 6 أحرف'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  });

export const listingSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(6, 'عنوان الإعلان يجب ألا يقل عن 6 أحرف')
      .max(140, 'عنوان الإعلان طويل جدًا'),
    city: z.string().trim().min(2, 'يرجى اختيار المدينة'),
    district: z.string().trim().min(2, 'يرجى اختيار المنطقة'),
    approximate_location: z
      .string()
      .trim()
      .min(4, 'يرجى كتابة وصف مختصر للموقع التقريبي (مثال: بالقرب من جامعة القاهرة)'),
    description: z
      .string()
      .trim()
      .min(20, 'يرجى كتابة وصف واضح لا يقل عن 20 حرفًا'),
    accommodation_type: z.enum([
      'full_apartment',
      'private_room',
      'shared_room',
      'individual_bed',
    ]),
    gender_preference: z.enum(['male', 'female', 'any']),
    rooms_count: z.coerce.number().int().min(1, 'عدد الغرف لا يقل عن 1').max(50),
    total_capacity: z.coerce.number().int().min(1, 'السعة الإجمالية لا تقل عن 1').max(100),
    current_occupants: z.coerce.number().int().min(0, 'عدد الساكنين الحاليين لا يقل عن 0').max(100),
    beds_count: z.coerce.number().int().min(1, 'عدد الأسرّة لا يقل عن 1').max(100),
    rental_price: z.coerce.number().positive('يرجى إدخال سعر إيجار صحيح أكبر من صفر'),
    rental_duration: z.enum(['daily', 'monthly', 'academic_term']),
    pricing_unit: z.enum(['apartment', 'room', 'bed', 'person']),
    amenities: z.array(z.string()).default([]),
  })
  .refine((data) => data.current_occupants <= data.total_capacity, {
    message: 'عدد الساكنين الحاليين لا يمكن أن يتجاوز السعة الإجمالية للشقة',
    path: ['current_occupants'],
  });

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(3, 'الاسم الكامل يجب ألا يقل عن 3 أحرف').max(100),
  phone: z
    .string()
    .trim()
    .regex(egyptPhoneRegex, 'يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678)'),
  gender: z.enum(['male', 'female']),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ListingFormValues = z.infer<typeof listingSchema>;
export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
