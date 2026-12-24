export type UserRole = 'student' | 'owner' | 'super_admin';
export type GenderType = 'male' | 'female';
export type GenderPreference = 'male' | 'female' | 'any';
export type AccountStatus = 'active' | 'suspended' | 'deactivated';

export type AccommodationType =
  | 'full_apartment'
  | 'private_room'
  | 'shared_room'
  | 'individual_bed';

export type RentalDuration = 'daily' | 'monthly' | 'academic_term';
export type PricingUnit = 'apartment' | 'room' | 'bed' | 'person';

export type ListingStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'rejected'
  | 'paused'
  | 'rented';

export type ReviewFeedbackType = 'none' | 'rejected' | 'edits_requested';

export type ContactRequestStatus =
  | 'new'
  | 'contacted_student'
  | 'contacted_owner'
  | 'viewing_scheduled'
  | 'converted'
  | 'closed';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentType = 'commission' | 'deposit' | 'rent' | 'refund';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Profile {
  id: string;
  user_code: string;
  full_name: string;
  phone: string;
  email: string | null;
  gender: GenderType;
  role: UserRole;
  account_status: AccountStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApartmentImage {
  id: string;
  apartment_id?: string;
  storage_path?: string;
  public_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at?: string;
}

export interface RoomRecord {
  id: string;
  apartment_id: string;
  room_label: string;
  room_type: string;
  capacity: number;
  current_occupants: number;
  price_override: number | null;
  is_available: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BedRecord {
  id: string;
  room_id: string;
  apartment_id: string;
  bed_label: string;
  is_occupied: boolean;
  price_override: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Apartment {
  id: string;
  apartment_code: string;
  owner_id: string;
  title: string;
  city: string;
  district: string;
  approximate_location: string;
  description: string;
  accommodation_type: AccommodationType;
  gender_preference: GenderPreference;
  rooms_count: number;
  total_capacity: number;
  current_occupants: number;
  available_places: number;
  beds_count: number;
  amenities: string[];
  rental_price: number;
  rental_duration: RentalDuration;
  pricing_unit: PricingUnit;
  status: ListingStatus;
  review_feedback_type: ReviewFeedbackType;
  rejection_reason: string | null;
  requested_edits: string | null;
  admin_notes: string | null;
  is_featured: boolean;
  reviewed_by: string | null;
  reviewed_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  images?: ApartmentImage[];
  owner?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone' | 'gender' | 'account_status'>;
}

/**
 * Privacy-safe public listing returned by `public_apartments` view.
 * NEVER contains owner phone, email, or personal full name.
 */
export interface PublicApartment {
  id: string;
  apartment_code: string;
  title: string;
  city: string;
  district: string;
  approximate_location: string;
  description: string;
  accommodation_type: AccommodationType;
  gender_preference: GenderPreference;
  rooms_count: number;
  total_capacity: number;
  current_occupants: number;
  available_places: number;
  beds_count: number;
  amenities: string[];
  rental_price: number;
  rental_duration: RentalDuration;
  pricing_unit: PricingUnit;
  status: ListingStatus;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  owner_code: string;
  images: ApartmentImage[];
}

export interface ContactRequest {
  id: string;
  request_code: string;
  student_id: string;
  apartment_id: string;
  owner_id: string;
  message: string | null;
  preferred_move_in: string | null;
  status: ContactRequestStatus;
  whatsapp_opened_at: string | null;
  admin_notes: string | null;
  handled_by: string | null;
  created_at: string;
  updated_at: string;
  apartment?: Pick<Apartment, 'id' | 'apartment_code' | 'title' | 'city' | 'district' | 'rental_price' | 'rental_duration' | 'pricing_unit'>;
  student?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone' | 'gender' | 'email'>;
  owner?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone' | 'gender' | 'email'>;
}

export interface OwnerContactRequestSummary {
  id: string;
  request_code: string;
  apartment_id: string;
  apartment_code: string;
  apartment_title: string;
  student_gender: GenderType;
  preferred_move_in: string | null;
  status: ContactRequestStatus;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  contact_request_id: string | null;
  student_id: string;
  apartment_id: string;
  owner_id: string;
  room_id: string | null;
  bed_id: string | null;
  start_date: string;
  end_date: string | null;
  agreed_price: number;
  rental_duration: RentalDuration;
  commission_rate: number;
  commission_amount: number;
  status: BookingStatus;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  apartment?: Pick<Apartment, 'id' | 'apartment_code' | 'title' | 'city' | 'district'>;
  student?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone' | 'gender'>;
  owner?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone' | 'gender'>;
}

export interface OwnerBookingSummary {
  id: string;
  booking_code: string;
  apartment_id: string;
  apartment_code: string;
  apartment_title: string;
  student_gender: GenderType;
  start_date: string;
  end_date: string | null;
  agreed_price: number;
  rental_duration: RentalDuration;
  commission_rate: number;
  commission_amount: number;
  status: BookingStatus;
  created_at: string;
}

export interface Payment {
  id: string;
  payment_code: string;
  booking_id: string;
  payer_id: string;
  payment_type: PaymentType;
  amount: number;
  currency: string;
  method: string | null;
  reference_number: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  recorded_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  booking?: Pick<Booking, 'id' | 'booking_code' | 'apartment_id'>;
  payer?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'role'>;
}

export interface AdminLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_code: string | null;
  details: Record<string, unknown>;
  created_at: string;
  actor?: Pick<Profile, 'id' | 'full_name' | 'user_code'> | null;
}

export interface PlatformSettings {
  id: number;
  platform_name_ar: string;
  platform_name_en: string;
  whatsapp_number: string;
  support_phone: string | null;
  support_email: string | null;
  office_address: string | null;
  working_hours: string | null;
  default_commission_rate?: number;
  facebook_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  updated_by?: string | null;
  updated_at?: string;
}

export interface AdminDashboardStats {
  total_students: number;
  total_owners: number;
  total_listings: number;
  published_listings: number;
  pending_approvals: number;
  rejected_listings: number;
  contact_requests: number;
  new_contact_requests: number;
  completed_bookings: number;
  total_bookings: number;
  total_commissions: number;
}

export interface ListingFilters {
  city?: string;
  district?: string;
  accommodation_type?: AccommodationType | '';
  rental_duration?: RentalDuration | '';
  gender_preference?: GenderPreference | '';
  min_price?: string;
  max_price?: string;
  search?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'featured';
}
