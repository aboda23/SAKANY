import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarCheck2,
  Clock,
  Eye,
  MessageSquareText,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Apartment, OwnerBookingSummary, OwnerContactRequestSummary } from '../../types/database';
import { LISTING_STATUS_META } from '../../lib/constants';
import { formatArabicDate, formatEGP } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export const OwnerOverviewPage: React.FC = () => {
  const { profile } = useAuth();
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [requestsCount, setRequestsCount] = useState(0);
  const [bookingsCount, setBookingsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const load = async () => {
      setLoading(true);
      try {
        const [{ data: aptData }, { data: reqData }, { data: bkgData }] = await Promise.all([
          supabase
            .from('apartments')
            .select('*')
            .eq('owner_id', profile.id)
            .order('created_at', { ascending: false }),
          supabase.rpc('get_owner_contact_requests'),
          supabase.rpc('get_owner_bookings'),
        ]);

        setApartments((aptData as Apartment[]) || []);
        setRequestsCount(((reqData as OwnerContactRequestSummary[]) || []).length);
        setBookingsCount(((bkgData as OwnerBookingSummary[]) || []).length);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [profile]);

  const publishedCount = apartments.filter((a) => a.status === 'published').length;
  const pendingCount = apartments.filter((a) => a.status === 'pending_review').length;

  const stats = [
    { label: 'إجمالي إعلاناتي', value: apartments.length, icon: Building2 },
    { label: 'إعلانات منشورة', value: publishedCount, icon: Eye },
    { label: 'قيد المراجعة', value: pendingCount, icon: Clock },
    { label: 'طلبات التواصل', value: requestsCount, icon: MessageSquareText },
    { label: 'الحجوزات المسجلة', value: bookingsCount, icon: CalendarCheck2 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            مرحبًا، {profile?.full_name}
          </h1>
          <p className="mt-1 text-sm text-softgray-text">
            تابع حالة إعلاناتك، طلبات التواصل المنسقة عبر الإدارة، وسجل الحجوزات.
          </p>
        </div>
        <Link to="/owner/listings/new">
          <Button variant="navy" leftIcon={<Plus className="h-4 w-4" />}>
            إضافة إعلان جديد
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="card-surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-softgray-text">{s.label}</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-navy latin-num">
                    {s.value}
                  </p>
                </div>
              );
            })}
      </div>

      {/* Recent Listings */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy">أحدث إعلاناتي</h2>
          <Link to="/owner/listings" className="text-sm font-semibold text-primary hover:underline">
            إدارة الكل
          </Link>
        </div>

        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-softgray-text">
            جارٍ تحميل البيانات...
          </div>
        ) : apartments.length === 0 ? (
          <EmptyState
            title="لم تضف أي وحدة سكنية بعد"
            description="أضف تفاصيل وصور شقتك أو غرفتك؛ سيراجعها فريق سَكَني ثم يتم نشرها للطلاب."
            action={
              <Link to="/owner/listings/new">
                <Button variant="navy" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                  إضافة أول إعلان
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full min-w-[680px] text-right text-sm">
              <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
                <tr>
                  <th className="px-4 py-3">رقم الوحدة</th>
                  <th className="px-4 py-3">العنوان</th>
                  <th className="px-4 py-3">السعر</th>
                  <th className="px-4 py-3">الحالة</th>
                  <th className="px-4 py-3">آخر تحديث</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-softgray-border">
                {apartments.slice(0, 6).map((apt) => {
                  const meta = LISTING_STATUS_META[apt.status];
                  return (
                    <tr key={apt.id} className="hover:bg-offwhite/50">
                      <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                        {apt.apartment_code}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-navy">{apt.title}</p>
                        <p className="text-xs text-softgray-text">
                          {apt.city} — {apt.district}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-navy latin-num">
                        {formatEGP(apt.rental_price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={apt.review_feedback_type === 'edits_requested' ? 'warning' : meta.tone}>
                          {apt.review_feedback_type === 'edits_requested'
                            ? 'مطلوب تعديلات'
                            : meta.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-softgray-text">
                        {formatArabicDate(apt.updated_at)}
                      </td>
                      <td className="px-4 py-3.5 text-left">
                        <Link
                          to={`/owner/listings/${apt.id}/edit`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          تعديل
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
