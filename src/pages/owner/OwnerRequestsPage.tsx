import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { OwnerContactRequestSummary } from '../../types/database';
import { CONTACT_REQUEST_STATUS_META, GENDER_LABELS } from '../../lib/constants';
import { formatArabicDate } from '../../lib/formatters';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';

export const OwnerRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<OwnerContactRequestSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.rpc('get_owner_contact_requests').then(({ data }) => {
      setRequests((data as OwnerContactRequestSummary[]) || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">طلبات التواصل</h1>
        <p className="mt-1 text-sm text-softgray-text">
          ملخص الطلبات الواردة لوحداتك عبر إدارة سَكَني.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-primary/15 bg-primary-soft/60 px-4 py-3 text-xs text-navy">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span>
          حفاظًا على خصوصية الطلاب، لا تظهر أرقام الهواتف الشخصية تلقائيًا؛ يتواصل فريق الإدارة معك
          مباشرةً لتأكيد التوافر وتنسيق المعاينة.
        </span>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ تحميل الطلبات...
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          title="لا توجد طلبات تواصل على وحداتك بعد"
          description="عند إرسال أي طالب طلب تواصل بخصوص إحدى وحداتك المنشورة سيظهر ملخصه هنا."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[650px] text-right text-sm">
            <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
              <tr>
                <th className="px-4 py-3">رقم الطلب</th>
                <th className="px-4 py-3">الوحدة</th>
                <th className="px-4 py-3">نوع المتقدم</th>
                <th className="px-4 py-3">تاريخ الانتقال المفضّل</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-softgray-border">
              {requests.map((r) => {
                const meta = CONTACT_REQUEST_STATUS_META[r.status];
                return (
                  <tr key={r.id} className="hover:bg-offwhite/50">
                    <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                      {r.request_code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-navy">{r.apartment_title}</p>
                      <p className="font-latin text-xs text-softgray-text">{r.apartment_code}</p>
                    </td>
                    <td className="px-4 py-3.5 text-softgray-text">
                      {GENDER_LABELS[r.student_gender]}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-softgray-text">
                      {formatArabicDate(r.preferred_move_in)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-softgray-text">
                      {formatArabicDate(r.created_at)}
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
