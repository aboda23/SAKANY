import React, { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { ContactRequest, ContactRequestStatus } from '../../types/database';
import { CONTACT_REQUEST_STATUS_META } from '../../lib/constants';
import {
  buildWhatsAppLink,
  formatArabicDateTime,
  translateAuthOrDbError,
} from '../../lib/formatters';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { EmptyState } from '../../components/ui/EmptyState';

export const AdminRequestsPage: React.FC = () => {
  const { profile } = useAuth();
  const toast = useToast();
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ContactRequestStatus | 'all'>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('contact_requests')
        .select(
          '*, apartment:apartments(id, apartment_code, title, city, district, rental_price, rental_duration, pricing_unit), student:profiles!contact_requests_student_id_fkey(id, user_code, full_name, phone, gender), owner:profiles!contact_requests_owner_id_fkey(id, user_code, full_name, phone, gender)'
        )
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setRequests((data as unknown as ContactRequest[]) || []);
    } catch (err) {
      toast.error('تعذّر تحميل الطلبات', translateAuthOrDbError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (req: ContactRequest, nextStatus: ContactRequestStatus) => {
    try {
      const { error } = await supabase
        .from('contact_requests')
        .update({ status: nextStatus, handled_by: profile?.id })
        .eq('id', req.id);
      if (error) throw error;

      await supabase.rpc('log_admin_action', {
        p_action: 'contact_request_updated',
        p_entity_type: 'contact_request',
        p_entity_id: req.id,
        p_entity_code: req.request_code,
        p_details: { status: nextStatus },
      });

      toast.success('تم تحديث حالة الطلب');
      load();
    } catch (err) {
      toast.error('تعذّر التحديث', translateAuthOrDbError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">طلبات التواصل</h1>
          <p className="mt-1 text-sm text-softgray-text">
            أرقام هواتف الطالب والمالك تظهر هنا للإدارة العليا فقط للتنسيق المباشر.
          </p>
        </div>

        <div className="w-52">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ContactRequestStatus | 'all')}
          >
            <option value="all">جميع الحالات</option>
            {Object.entries(CONTACT_REQUEST_STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ تحميل الطلبات...
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          title="لا توجد طلبات تواصل"
          description="ستظهر هنا كل طلبات التواصل المرسلة من الطلاب عبر المنصة."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const meta = CONTACT_REQUEST_STATUS_META[req.status];
            return (
              <div key={req.id} className="card-surface p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="navy" className="font-latin">
                        {req.request_code}
                      </Badge>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <span className="text-xs text-softgray-text">
                        {formatArabicDateTime(req.created_at)}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-base font-bold text-navy">
                      {req.apartment?.title} ({req.apartment?.apartment_code})
                    </h2>
                  </div>

                  <div className="w-48">
                    <Select
                      value={req.status}
                      onChange={(e) =>
                        updateStatus(req, e.target.value as ContactRequestStatus)
                      }
                    >
                      {Object.entries(CONTACT_REQUEST_STATUS_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 rounded-xl border border-softgray-border bg-offwhite p-4 sm:grid-cols-2">
                  {/* Student Private Contact */}
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-softgray-text">بيانات الطالب</p>
                      <p className="text-sm font-bold text-navy">
                        {req.student?.full_name} ({req.student?.user_code})
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-latin text-xs text-primary">
                        <Phone className="h-3.5 w-3.5" />
                        {req.student?.phone}
                      </p>
                    </div>
                    {req.student?.phone && (
                      <a
                        href={buildWhatsAppLink(
                          req.student.phone,
                          `مرحبًا ${req.student.full_name}، نتواصل معك من إدارة سَكَني بخصوص الطلب رقم ${req.request_code}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        واتساب
                      </a>
                    )}
                  </div>

                  {/* Owner Private Contact */}
                  <div className="flex items-center justify-between gap-3 border-t border-softgray-border pt-3 sm:border-r sm:border-t-0 sm:pr-4 sm:pt-0">
                    <div>
                      <p className="text-[11px] font-semibold text-softgray-text">بيانات المالك</p>
                      <p className="text-sm font-bold text-navy">
                        {req.owner?.full_name} ({req.owner?.user_code})
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-latin text-xs text-primary">
                        <Phone className="h-3.5 w-3.5" />
                        {req.owner?.phone}
                      </p>
                    </div>
                    {req.owner?.phone && (
                      <a
                        href={buildWhatsAppLink(
                          req.owner.phone,
                          `مرحبًا ${req.owner.full_name}، نتواصل معك من إدارة سَكَني بخصوص طلب استفسار (${req.request_code}) على الوحدة ${req.apartment?.apartment_code}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-medium text-white hover:bg-navy-light"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        واتساب
                      </a>
                    )}
                  </div>
                </div>

                {req.message && (
                  <p className="text-xs leading-relaxed text-softgray-text">
                    <strong className="text-navy">رسالة الطالب: </strong>
                    {req.message}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
