import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  CheckCircle2,
  DoorOpen,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { usePublicListingDetail } from '../../hooks/useListings';
import { supabase } from '../../lib/supabase';
import type { RoomRecord } from '../../types/database';
import {
  ACCOMMODATION_TYPE_LABELS,
  AMENITY_LABEL_MAP,
  GENDER_PREFERENCE_LABELS,
  PRICING_UNIT_LABELS,
  RENTAL_DURATION_LABELS,
} from '../../lib/constants';
import { formatArabicDate, formatEGP } from '../../lib/formatters';
import { ImageGallery } from '../../components/listings/ImageGallery';
import { ContactRequestModal } from '../../components/contact/ContactRequestModal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';

export const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { listing, loading, error, refetch } = usePublicListingDetail(id);
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    if (!listing?.id) return;
    supabase
      .from('rooms')
      .select('id, apartment_id, room_label, room_type, capacity, current_occupants, price_override, is_available, notes, created_at, updated_at')
      .eq('apartment_id', listing.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setRooms((data as RoomRecord[]) || []);
      });
  }, [listing?.id]);

  if (loading) {
    return (
      <div className="container-page py-10 space-y-6">
        <Skeleton className="h-6 w-40" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="aspect-[16/10] w-full rounded-xl" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-28 w-full" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-14">
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="الإعلان غير متاح أو لم يُنشر بعد"
          description="قد يكون الإعلان قيد المراجعة الإدارية أو متوقفًا مؤقتًا أو غير موجود."
          action={
            <Link to="/explore">
              <Button variant="navy">العودة لاستكشاف السكن</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-page">
        {/* Breadcrumb */}
        <Link
          to="/explore"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-softgray-text transition hover:text-navy"
        >
          <ArrowRight className="h-4 w-4" />
          العودة إلى قائمة السكن
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Main Column */}
          <div className="space-y-6 lg:col-span-8">
            <ImageGallery images={listing.images || []} title={listing.title} />

            {/* Header Info */}
            <div className="card-surface p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy" className="font-latin">
                  {listing.apartment_code}
                </Badge>
                <Badge tone="info">
                  {ACCOMMODATION_TYPE_LABELS[listing.accommodation_type]}
                </Badge>
                <Badge tone="neutral">
                  {GENDER_PREFERENCE_LABELS[listing.gender_preference]}
                </Badge>
                {listing.is_featured && <Badge tone="gold">سكن مميز</Badge>}
                <Badge tone={listing.available_places > 0 ? 'success' : 'danger'}>
                  {listing.available_places > 0 ? 'أماكن متاحة' : 'مكتمل السعة'}
                </Badge>
              </div>

              <h1 className="mt-4 font-display text-2xl font-extrabold text-navy sm:text-3xl">
                {listing.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-softgray-text">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gold-hover" />
                  {listing.city} — {listing.district} ({listing.approximate_location})
                </span>
                <span className="text-xs">
                  تاريخ النشر: {formatArabicDate(listing.published_at || listing.created_at)}
                </span>
              </div>

              {/* Explicit Capacity Breakdown */}
              <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-softgray-border bg-offwhite p-4 sm:grid-cols-4">
                <div>
                  <p className="flex items-center gap-1 text-xs text-softgray-text">
                    <DoorOpen className="h-3.5 w-3.5" /> عدد الغرف
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-navy latin-num">
                    {listing.rooms_count}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs text-softgray-text">
                    <Users className="h-3.5 w-3.5" /> السعة الإجمالية
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-navy latin-num">
                    {listing.total_capacity}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs text-softgray-text">
                    <Users className="h-3.5 w-3.5" /> الساكنون حاليًا
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-navy latin-num">
                    {listing.current_occupants}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs text-softgray-text">
                    <BedDouble className="h-3.5 w-3.5" /> الأماكن المتاحة
                  </p>
                  <p
                    className={`mt-1 font-display text-xl font-bold latin-num ${
                      listing.available_places > 0 ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {listing.available_places}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-softgray-border pt-6">
                <h2 className="font-display text-lg font-bold text-navy">وصف الوحدة</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-[1.9] text-softgray-text sm:text-[15px]">
                  {listing.description}
                </p>
              </div>
            </div>

            {/* Rooms Breakdown */}
            {rooms.length > 0 && (
              <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold text-navy">تفاصيل الغرف</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {rooms.map((room) => {
                    const available = Math.max(0, room.capacity - room.current_occupants);
                    return (
                      <div
                        key={room.id}
                        className="rounded-lg border border-softgray-border bg-offwhite/60 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-navy">
                            {room.room_label}
                          </h3>
                          <Badge tone={available > 0 ? 'success' : 'neutral'}>
                            {available > 0 ? `متاح ${available}` : 'مكتملة'}
                          </Badge>
                        </div>
                        <p className="mt-1.5 text-xs text-softgray-text">
                          {room.room_type === 'private' ? 'غرفة فردية' : 'غرفة مشتركة'} · السعة:{' '}
                          <span className="latin-num font-semibold text-navy">{room.capacity}</span>{' '}
                          · الحالي:{' '}
                          <span className="latin-num font-semibold text-navy">
                            {room.current_occupants}
                          </span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Amenities */}
            {listing.amenities && listing.amenities.length > 0 && (
              <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold text-navy">المرافق والتجهيزات</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {listing.amenities.map((id) => (
                    <div
                      key={id}
                      className="flex items-center gap-2 rounded-lg border border-softgray-border bg-offwhite/60 px-3 py-2.5 text-sm text-navy"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                      <span>{AMENITY_LABEL_MAP[id] || id}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Booking / Contact Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-[88px] space-y-4">
              <div className="card-surface p-6">
                <p className="text-xs font-medium text-softgray-text">السعر المعلن</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-navy latin-num">
                    {formatEGP(listing.rental_price)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-softgray-text">
                  إيجار {RENTAL_DURATION_LABELS[listing.rental_duration]} ·{' '}
                  {PRICING_UNIT_LABELS[listing.pricing_unit]}
                </p>

                <div className="my-5 space-y-2.5 border-y border-softgray-border py-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-softgray-text">رقم الوحدة</span>
                    <span className="font-latin font-semibold text-navy">
                      {listing.apartment_code}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-softgray-text">مرجع المالك</span>
                    <span className="font-latin font-semibold text-navy">
                      {listing.owner_code}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-softgray-text">إجمالي الأسرّة</span>
                    <span className="latin-num font-semibold text-navy">{listing.beds_count}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-softgray-text">الأماكن المتاحة</span>
                    <span
                      className={`latin-num font-bold ${
                        listing.available_places > 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {listing.available_places} من {listing.total_capacity}
                    </span>
                  </div>
                </div>

                <Button
                  variant="navy"
                  size="lg"
                  fullWidth
                  leftIcon={<MessageCircle className="h-5 w-5" />}
                  onClick={() => setContactOpen(true)}
                >
                  تواصل مع إدارة سكني
                </Button>

                <div className="mt-4 flex items-start gap-2 rounded-lg bg-offwhite p-3 text-xs leading-relaxed text-softgray-text">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    رقم هاتف المالك محمي ولا يُعرض مباشرةً؛ يتولى فريق إدارة سَكَني التنسيق الكامل
                    معك وترتيب المعاينة.
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-softgray-border bg-white p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-hover" />
                  <p className="text-xs leading-relaxed text-softgray-text">
                    تمت مراجعة اكتمال بيانات هذا الإعلان قبل نشره. ننصح دائمًا بمعاينة الوحدة
                    ومراجعة شروط التعاقد قبل سداد أي مبلغ مالي.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <ContactRequestModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        listing={listing}
      />
    </div>
  );
};
