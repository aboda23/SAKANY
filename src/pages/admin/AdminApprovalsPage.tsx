import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  MapPin,
  Phone,
  User,
  XCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import type { Apartment } from '../../types/database';
import {
  ACCOMMODATION_TYPE_LABELS,
  AMENITY_LABEL_MAP,
  GENDER_PREFERENCE_LABELS,
  PRICING_UNIT_LABELS,
  RENTAL_DURATION_LABELS,
} from '../../lib/constants';
import { formatArabicDateTime, formatEGP, translateAuthOrDbError } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageGallery } from '../../components/listings/ImageGallery';

interface AdminApprovalsPageProps {
  onPendingChanged?: () => void;
}

export const AdminApprovalsPage: React.FC<AdminApprovalsPageProps> = ({ onPendingChanged }) => {
  const toast = useToast();
  const [items, setItems] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Apartment | null>(null);
  const [decisionModal, setDecisionModal] = useState<'reject' | 'request_edits' | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('apartments')
        .select(
          '*, images:apartment_images(*), owner:profiles!apartments_owner_id_fkey(id, user_code, full_name, phone, gender, account_status)'
        )
        .eq('status', 'pending_review')
        .order('created_at', { ascending: true });
      if (error) throw error;
      setItems((data as unknown as Apartment[]) || []);
    } catch (err) {
      toast.error('تعذّر تحميل طلبات المراجعة', translateAuthOrDbError(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const submitDecision = async (decision: 'approve' | 'reject' | 'request_edits') => {
    if (!selected) return;
    if ((decision === 'reject' || decision === 'request_edits') && !note.trim()) {
      toast.error(
        decision === 'reject' ? 'يرجى كتابة سبب الرفض' : 'يرجى توضيح التعديلات المطلوبة'
      );
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.rpc('admin_review_listing', {
        p_apartment_id: selected.id,
        p_decision: decision,
        p_note: note.trim() || null,
      });
      if (error) throw error;

      toast.success(
        decision === 'approve'
          ? 'تم اعتماد الإعلان ونشره للطلاب'
          : decision === 'reject'
            ? 'تم رفض الإعلان وإبلاغ المالك بالسبب'
            : 'تم إرسال طلب التعديلات للمالك'
      );

      setDecisionModal(null);
      setNote('');
      setSelected(null);
      await load();
      onPendingChanged?.();
    } catch (err) {
      toast.error('تعذّر تنفيذ القرار', translateAuthOrDbError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">
          طلبات مراجعة واعتماد الإعلانات
        </h1>
        <p className="mt-1 text-sm text-softgray-text">
          لا يظهر أي إعلان للطلاب قبل مراجعته هنا والموافقة عليه.
        </p>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ تحميل الإعلانات المعلّقة...
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="لا توجد إعلانات بانتظار المراجعة"
          description="تم التعامل مع جميع طلبات النشر المرسلة من الملاك."
        />
      ) : (
        <div className="grid gap-4">
          {items.map((apt) => {
            const thumb = apt.images?.find((i) => i.is_primary)?.public_url || apt.images?.[0]?.public_url;
            return (
              <div key={apt.id} className="card-surface p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  <div className="h-28 w-full shrink-0 overflow-hidden rounded-lg bg-softgray lg:w-44">
                    {thumb ? (
                      <img src={thumb} alt={apt.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-softgray-muted">
                        لا توجد صور
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="navy" className="font-latin text-[11px]">
                        {apt.apartment_code}
                      </Badge>
                      <Badge tone="warning">بانتظار المراجعة</Badge>
                      <span className="text-xs text-softgray-text">
                        {ACCOMMODATION_TYPE_LABELS[apt.accommodation_type]} ·{' '}
                        {GENDER_PREFERENCE_LABELS[apt.gender_preference]}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-base font-bold text-navy">{apt.title}</h2>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-softgray-text">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-gold-hover" />
                        {apt.city} — {apt.district}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {apt.owner?.full_name} ({apt.owner?.user_code})
                      </span>
                      <span className="font-semibold text-navy latin-num">
                        {formatEGP(apt.rental_price)} / {RENTAL_DURATION_LABELS[apt.rental_duration]}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-softgray-muted">
                      تاريخ الإرسال: {formatArabicDateTime(apt.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      variant="navy"
                      size="sm"
                      leftIcon={<Eye className="h-4 w-4" />}
                      onClick={() => setSelected(apt)}
                    >
                      فحص ومراجعة
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Review Modal */}
      <Modal
        open={Boolean(selected) && !decisionModal}
        onClose={() => setSelected(null)}
        title={`مراجعة الإعلان ${selected?.apartment_code || ''}`}
        subtitle={selected?.title}
        size="xl"
        footer={
          selected && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  leftIcon={<XCircle className="h-4 w-4" />}
                  onClick={() => {
                    setNote('');
                    setDecisionModal('reject');
                  }}
                >
                  رفض الإعلان
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Edit3 className="h-4 w-4" />}
                  onClick={() => {
                    setNote('');
                    setDecisionModal('request_edits');
                  }}
                >
                  طلب تعديلات
                </Button>
              </div>
              <Button
                variant="success"
                loading={busy}
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => submitDecision('approve')}
              >
                اعتماد ونشر الإعلان
              </Button>
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <ImageGallery images={selected.images || []} title={selected.title} />

            <div className="grid gap-4 rounded-xl border border-softgray-border bg-offwhite p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-softgray-text">بيانات المالك (خاصة بالإدارة)</p>
                <p className="mt-1 text-sm font-bold text-navy">
                  {selected.owner?.full_name} ({selected.owner?.user_code})
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-primary font-latin">
                  <Phone className="h-3.5 w-3.5" />
                  {selected.owner?.phone}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-softgray-text">السعر والموقع</p>
                <p className="mt-1 text-sm font-bold text-navy latin-num">
                  {formatEGP(selected.rental_price)} / {RENTAL_DURATION_LABELS[selected.rental_duration]} (
                  {PRICING_UNIT_LABELS[selected.pricing_unit]})
                </p>
                <p className="mt-0.5 text-xs text-softgray-text">
                  {selected.city} — {selected.district} ({selected.approximate_location})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
              <div className="rounded-lg border border-softgray-border p-3">
                <p className="text-[11px] text-softgray-text">الغرف</p>
                <p className="font-display text-lg font-bold text-navy latin-num">
                  {selected.rooms_count}
                </p>
              </div>
              <div className="rounded-lg border border-softgray-border p-3">
                <p className="text-[11px] text-softgray-text">السعة الكلية</p>
                <p className="font-display text-lg font-bold text-navy latin-num">
                  {selected.total_capacity}
                </p>
              </div>
              <div className="rounded-lg border border-softgray-border p-3">
                <p className="text-[11px] text-softgray-text">الساكنون حاليًا</p>
                <p className="font-display text-lg font-bold text-navy latin-num">
                  {selected.current_occupants}
                </p>
              </div>
              <div className="rounded-lg border border-softgray-border p-3">
                <p className="text-[11px] text-softgray-text">الأماكن المتاحة</p>
                <p className="font-display text-lg font-bold text-emerald-700 latin-num">
                  {selected.available_places}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-navy">الوصف</h3>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-softgray-text">
                {selected.description}
              </p>
            </div>

            {selected.amenities?.length > 0 && (
              <div>
                <h3 className="font-display text-sm font-bold text-navy">المرافق</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selected.amenities.map((id) => (
                    <Badge key={id} tone="info">
                      {AMENITY_LABEL_MAP[id] || id}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject / Request Edits Modal */}
      <Modal
        open={Boolean(decisionModal)}
        onClose={() => setDecisionModal(null)}
        title={decisionModal === 'reject' ? 'رفض الإعلان' : 'طلب تعديلات من المالك'}
        subtitle={selected?.apartment_code}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDecisionModal(null)}>
              إلغاء
            </Button>
            <Button
              variant={decisionModal === 'reject' ? 'danger' : 'navy'}
              loading={busy}
              onClick={() => submitDecision(decisionModal!)}
            >
              {decisionModal === 'reject' ? 'تأكيد الرفض' : 'إرسال طلب التعديلات'}
            </Button>
          </>
        }
      >
        <Textarea
          label={decisionModal === 'reject' ? 'سبب الرفض (يظهر للمالك)' : 'التعديلات المطلوبة (تظهر للمالك)'}
          rows={4}
          placeholder="اكتب ملاحظة واضحة ومهنية لمساعدة المالك..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          required
        />
      </Modal>
    </div>
  );
};
