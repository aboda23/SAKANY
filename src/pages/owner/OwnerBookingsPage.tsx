import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { OwnerBookingSummary } from '../../types/database';
import { BOOKING_STATUS_META, RENTAL_DURATION_LABELS } from '../../lib/constants';
import { formatArabicDate, formatEGP } from '../../lib/formatters';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';

export const OwnerBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<OwnerBookingSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.rpc('get_owner_bookings').then(({ data }) => {
      setBookings((data as OwnerBookingSummary[]) || []);
      setLoading(false);
    });
  }, []);

  const totalAgreed = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.agreed_price || 0), 0);

  const totalCommission = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.commission_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">الحجوزات والعمولات</h1>
        <p className="mt-1 text-sm text-softgray-text">
          سجل الحجوزات المرتبطة بوحداتك وتفاصيل عمولة المنصة.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-softgray-text">إجمالي قيمة الحجوزات المؤكدة</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-navy latin-num">
            {formatEGP(totalAgreed)}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-softgray-text">إجمالي عمولة المنصة المستحقة</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-gold-hover latin-num">
            {formatEGP(totalCommission)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ تحميل الحجوزات...
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="لا توجد حجوزات مسجلة بعد"
          description="عند إتمام أي حجز عبر إدارة سَكَني سيظهر هنا مع تفاصيل العمولة."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-right text-sm">
            <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
              <tr>
                <th className="px-4 py-3">رقم الحجز</th>
                <th className="px-4 py-3">الوحدة</th>
                <th className="px-4 py-3">الفترة</th>
                <th className="px-4 py-3">قيمة الإيجار</th>
                <th className="px-4 py-3">العمولة</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-softgray-border">
              {bookings.map((b) => {
                const meta = BOOKING_STATUS_META[b.status];
                return (
                  <tr key={b.id} className="hover:bg-offwhite/50">
                    <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                      {b.booking_code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-navy">{b.apartment_title}</p>
                      <p className="font-latin text-xs text-softgray-text">{b.apartment_code}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-softgray-text">
                      <p>{formatArabicDate(b.start_date)}</p>
                      <p>{RENTAL_DURATION_LABELS[b.rental_duration]}</p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-navy latin-num">
                      {formatEGP(b.agreed_price)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-gold-hover latin-num">
                      {formatEGP(b.commission_amount)} ({b.commission_rate}%)
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
