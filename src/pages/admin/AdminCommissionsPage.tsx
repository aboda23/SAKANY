import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { Booking, Payment, PaymentStatus, PaymentType } from '../../types/database';
import { PAYMENT_STATUS_META, PAYMENT_TYPE_LABELS } from '../../lib/constants';
import { formatArabicDate, formatEGP, translateAuthOrDbError } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Input } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';

export const AdminCommissionsPage: React.FC = () => {
  const { profile } = useAuth();
  const toast = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [bookingId, setBookingId] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('commission');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('تحويل بنكي / إنستا باي');
  const [status, setStatus] = useState<PaymentStatus>('paid');
  const [refNo, setRefNo] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: payData }, { data: bkgData }] = await Promise.all([
      supabase
        .from('payments')
        .select(
          '*, booking:bookings(id, booking_code, apartment_id), payer:profiles!payments_payer_id_fkey(id, user_code, full_name, role)'
        )
        .order('created_at', { ascending: false }),
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
    ]);

    setPayments((payData as unknown as Payment[]) || []);
    setBookings((bkgData as Booking[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleBookingPick = (nextId: string) => {
    setBookingId(nextId);
    const found = bookings.find((b) => b.id === nextId);
    if (found) setAmount(String(found.commission_amount || found.agreed_price));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const bkg = bookings.find((b) => b.id === bookingId);
    if (!bkg || !(Number(amount) > 0)) {
      toast.error('يرجى اختيار الحجز وإدخال مبلغ صحيح');
      return;
    }

    setSaving(true);
    try {
      const payerId = paymentType === 'commission' ? bkg.owner_id : bkg.student_id;
      const { data, error } = await supabase
        .from('payments')
        .insert({
          booking_id: bkg.id,
          payer_id: payerId,
          payment_type: paymentType,
          amount: Number(amount),
          method: method.trim() || null,
          reference_number: refNo.trim() || null,
          status,
          paid_at: status === 'paid' ? new Date().toISOString() : null,
          recorded_by: profile?.id,
        })
        .select('id, payment_code')
        .single();
      if (error) throw error;

      await supabase.rpc('log_admin_action', {
        p_action: 'payment_recorded',
        p_entity_type: 'payment',
        p_entity_id: data.id,
        p_entity_code: data.payment_code,
        p_details: { amount: Number(amount), type: paymentType, status },
      });

      toast.success('تم تسجيل الدفعة بنجاح');
      setModalOpen(false);
      setRefNo('');
      load();
    } catch (err) {
      toast.error('تعذّر تسجيل الدفعة', translateAuthOrDbError(err));
    } finally {
      setSaving(false);
    }
  };

  const totalPaidCommissions = payments
    .filter((p) => p.payment_type === 'commission' && p.status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalPendingCommissions = payments
    .filter((p) => p.payment_type === 'commission' && p.status === 'pending')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            العمولات وسجل المدفوعات
          </h1>
          <p className="mt-1 text-sm text-softgray-text">
            متابعة العمولات المحصّلة والمستحقة وجميع العمليات المالية.
          </p>
        </div>
        <Button
          variant="navy"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setModalOpen(true)}
        >
          تسجيل دفعة
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card-surface p-5">
          <p className="text-xs text-softgray-text">إجمالي العمولات المدفوعة</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-emerald-700 latin-num">
            {formatEGP(totalPaidCommissions)}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-softgray-text">عمولات معلّقة التحصيل</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-amber-700 latin-num">
            {formatEGP(totalPendingCommissions)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ التحميل...
        </div>
      ) : payments.length === 0 ? (
        <EmptyState
          title="لا توجد مدفوعات مسجلة"
          description="سجّل أول عملية عمولة أو دفعة مالية مرتبطة بحجز."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-right text-sm">
            <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
              <tr>
                <th className="px-4 py-3">رقم العملية</th>
                <th className="px-4 py-3">الحجز</th>
                <th className="px-4 py-3">الطرف</th>
                <th className="px-4 py-3">النوع</th>
                <th className="px-4 py-3">المبلغ</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-softgray-border">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-latin font-semibold">{p.payment_code}</td>
                  <td className="px-4 py-3 font-latin text-xs">{p.booking?.booking_code || '—'}</td>
                  <td className="px-4 py-3 text-xs">{p.payer?.full_name || '—'}</td>
                  <td className="px-4 py-3 text-xs">{PAYMENT_TYPE_LABELS[p.payment_type]}</td>
                  <td className="px-4 py-3 latin-num font-semibold">{formatEGP(p.amount)}</td>
                  <td className="px-4 py-3 text-xs">{formatArabicDate(p.paid_at || p.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={PAYMENT_STATUS_META[p.status].tone}>
                      {PAYMENT_STATUS_META[p.status].label}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="تسجيل دفعة مالية" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select label="الحجز المرتبط" value={bookingId} onChange={(e) => handleBookingPick(e.target.value)} required>
            <option value="">اختر الحجز...</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.booking_code} — عمولة {formatEGP(b.commission_amount)}
              </option>
            ))}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="نوع العملية" value={paymentType} onChange={(e) => setPaymentType(e.target.value as PaymentType)}>
              {Object.entries(PAYMENT_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Select label="الحالة" value={status} onChange={(e) => setStatus(e.target.value as PaymentStatus)}>
              {Object.entries(PAYMENT_STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="المبلغ (ج.م)"
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <Input label="وسيلة الدفع" value={method} onChange={(e) => setMethod(e.target.value)} />
          <Input
            label="رقم مرجعي (اختياري)"
            value={refNo}
            onChange={(e) => setRefNo(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="navy" loading={saving}>
              حفظ العملية
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
