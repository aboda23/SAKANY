import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import type { AccountStatus, Apartment, Booking, Profile } from '../../types/database';
import {
  ACCOUNT_STATUS_META,
  BOOKING_STATUS_META,
  GENDER_LABELS,
  LISTING_STATUS_META,
  ROLE_LABELS,
} from '../../lib/constants';
import {
  buildWhatsAppLink,
  formatArabicDate,
  formatEGP,
  translateAuthOrDbError,
} from '../../lib/formatters';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';

export const AdminUserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();

  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [listings, setListings] = useState<Apartment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const { data: p } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
    if (p) {
      setUserProfile(p as Profile);
      const [{ data: aptData }, { data: bkgData }] = await Promise.all([
        supabase
          .from('apartments')
          .select('*')
          .eq('owner_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('bookings')
          .select('*, apartment:apartments(id, apartment_code, title)')
          .or(`owner_id.eq.${id},student_id.eq.${id}`)
          .order('created_at', { ascending: false }),
      ]);
      setListings((aptData as Apartment[]) || []);
      setBookings((bkgData as Booking[]) || []);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (status: AccountStatus) => {
    if (!userProfile) return;
    setBusy(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ account_status: status })
        .eq('id', userProfile.id);
      if (error) throw error;

      await supabase.rpc('log_admin_action', {
        p_action: 'user_status_updated',
        p_entity_type: 'profile',
        p_entity_id: userProfile.id,
        p_entity_code: userProfile.user_code,
        p_details: { status },
      });

      toast.success('تم تحديث حالة الحساب');
      load();
    } catch (err) {
      toast.error('تعذّر تحديث الحالة', translateAuthOrDbError(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!userProfile) {
    return <p className="text-sm text-softgray-text">لم يتم العثور على المستخدم.</p>;
  }

  const meta = ACCOUNT_STATUS_META[userProfile.account_status];

  return (
    <div className="space-y-6">
      <Link
        to="/admin/users"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-softgray-text hover:text-navy"
      >
        <ArrowRight className="h-4 w-4" />
        العودة لقائمة المستخدمين
      </Link>

      <div className="card-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="navy" className="font-latin">
                {userProfile.user_code}
              </Badge>
              <Badge tone={userProfile.role === 'super_admin' ? 'gold' : 'info'}>
                {ROLE_LABELS[userProfile.role]}
              </Badge>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-navy">
              {userProfile.full_name}
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-softgray-text">
              <span className="inline-flex items-center gap-1.5 font-latin font-medium text-navy">
                <Phone className="h-4 w-4 text-primary" />
                {userProfile.phone}
              </span>
              <span>النوع: {GENDER_LABELS[userProfile.gender]}</span>
              <span>تاريخ التسجيل: {formatArabicDate(userProfile.created_at)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={buildWhatsAppLink(userProfile.phone, `مرحبًا ${userProfile.full_name}، نتواصل معك من إدارة سَكَني.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="success" size="sm" leftIcon={<MessageCircle className="h-4 w-4" />}>
                واتساب
              </Button>
            </a>
            {userProfile.role !== 'super_admin' && (
              <>
                {userProfile.account_status !== 'active' && (
                  <Button variant="navy" size="sm" loading={busy} onClick={() => updateStatus('active')}>
                    تفعيل الحساب
                  </Button>
                )}
                {userProfile.account_status !== 'suspended' && (
                  <Button variant="outline" size="sm" loading={busy} onClick={() => updateStatus('suspended')}>
                    إيقاف مؤقت
                  </Button>
                )}
                {userProfile.account_status !== 'deactivated' && (
                  <Button variant="danger" size="sm" loading={busy} onClick={() => updateStatus('deactivated')}>
                    تعطيل
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Owner Listings */}
      {userProfile.role === 'owner' && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">
            إعلانات المالك ({listings.length})
          </h2>
          {listings.length === 0 ? (
            <div className="card-surface p-6 text-sm text-softgray-text">
              لم يضف هذا المالك أي إعلانات بعد.
            </div>
          ) : (
            <div className="card-surface overflow-x-auto">
              <table className="w-full min-w-[650px] text-right text-sm">
                <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
                  <tr>
                    <th className="px-4 py-3">الكود</th>
                    <th className="px-4 py-3">العنوان</th>
                    <th className="px-4 py-3">السعر</th>
                    <th className="px-4 py-3">الحالة</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-softgray-border">
                  {listings.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-latin font-semibold">{a.apartment_code}</td>
                      <td className="px-4 py-3">{a.title}</td>
                      <td className="px-4 py-3 latin-num font-semibold">{formatEGP(a.rental_price)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={LISTING_STATUS_META[a.status].tone}>
                          {LISTING_STATUS_META[a.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-left">
                        <Link
                          to={`/admin/listings/${a.id}/edit`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          تعديل
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Bookings History */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-navy">
          سجل الحجوزات ({bookings.length})
        </h2>
        {bookings.length === 0 ? (
          <div className="card-surface p-6 text-sm text-softgray-text">
            لا توجد حجوزات مرتبطة بهذا الحساب.
          </div>
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full min-w-[650px] text-right text-sm">
              <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
                <tr>
                  <th className="px-4 py-3">رقم الحجز</th>
                  <th className="px-4 py-3">الوحدة</th>
                  <th className="px-4 py-3">التاريخ</th>
                  <th className="px-4 py-3">القيمة</th>
                  <th className="px-4 py-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-softgray-border">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-latin font-semibold">{b.booking_code}</td>
                    <td className="px-4 py-3">{b.apartment?.title || b.apartment?.apartment_code}</td>
                    <td className="px-4 py-3 text-xs">{formatArabicDate(b.start_date)}</td>
                    <td className="px-4 py-3 latin-num font-semibold">{formatEGP(b.agreed_price)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={BOOKING_STATUS_META[b.status].tone}>
                        {BOOKING_STATUS_META[b.status].label}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
