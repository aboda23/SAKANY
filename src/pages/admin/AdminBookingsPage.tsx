import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { Apartment, Booking, BookingStatus, Profile, RentalDuration } from '../../types/database';
import { BOOKING_STATUS_META, RENTAL_DURATION_LABELS } from '../../lib/constants';
import { formatArabicDate, formatEGP, translateAuthOrDbError } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { EmptyState } from '../../components/ui/EmptyState';

export const AdminBookingsPage: React.FC = () => {
  const { profile } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [students, setStudents] = useState<Pick<Profile, 'id' | 'user_code' | 'full_name'>[]>([]);
  const [apartments, setApartments] = useState<Pick<Apartment, 'id' | 'apartment_code' | 'title' | 'owner_id' | 'rental_price' | 'rental_duration'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [studentId, setStudentId] = useState('');
  const [apartmentId, setApartmentId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [agreedPrice, setAgreedPrice] = useState('');
  const [rentalDuration, setRentalDuration] = useState<RentalDuration>('monthly');
  const [commissionRate, setCommissionRate] = useState('10');
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: bkgData }, { data: stuData }, { data: aptData }, { data: settingsData }] =
      await Promise.all([
        supabase
          .from('bookings')
          .select(
            '*, apartment:apartments(id, apartment_code, title), student:profiles!bookings_student_id_fkey(id, user_code, full_name, phone), owner:profiles!bookings_owner_id_fkey(id, user_code, full_name, phone)'
          )
          .order('created_at', { ascending: false }),
        supabase.from('profiles').select('id, user_code, full_name').eq('role', 'student').order('full_name'),
        supabase.from('apartments').select('id, apartment_code, title, owner_id, rental_price, rental_duration').order('apartment_code'),
        supabase.from('platform_settings').select('default_commission_rate').eq('id', 1).maybeSingle(),
      ]);

    setBookings((bkgData as unknown as Booking[]) || []);
    setStudents((stuData as Pick<Profile, 'id' | 'user_code' | 'full_name'>[]) || []);
    setApartments((aptData as Pick<Apartment, 'id' | 'apartment_code' | 'title' | 'owner_id' | 'rental_price' | 'rental_duration'>[]) || []);
    if (settingsData?.default_commission_rate != null) {
      setCommissionRate(String(settingsData.default_commission_rate));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleApartmentChange = (nextId: string) => {
    setApartmentId(nextId);
    const found = apartments.find((a) => a.id === nextId);
    if (found) {
      setAgreedPrice(String(found.rental_price));
      setRentalDuration(found.rental_duration);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const apt = apartments.find((a) => a.id === apartmentId);
    if (!apt || !studentId || !startDate) {
      toast.error('يرجى استكمال الحقول المطلوبة');
      return;
    }

    const price = Number(agreedPrice) || 0;
    const rate = Number(commissionRate) || 0;
    const commAmount = Math.round(((price * rate) / 100) * 100) / 100;

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          student_id: studentId,
          apartment_id: apt.id,
          owner_id: apt.owner_id,
          start_date: startDate,
          end_date: endDate || null,
          agreed_price: price,
          rental_duration: rentalDuration,
          commission_rate: rate,
          commission_amount: commAmount,
          status: 'confirmed',
          notes: notes.trim() || null,
          created_by: profile?.id,
        })
        .select('id, booking_code')
        .single();
      if (error) throw error;

      await supabase.rpc('log_admin_action', {
        p_action: 'booking_created',
        p_entity_type: 'booking',
        p_entity_id: data.id,
        p_entity_code: data.booking_code,
        p_details: { apartment_code: apt.apartment_code, agreed_price: price },
      });

      toast.success('تم تسجيل الحجز بنجاح', `رقم الحجز: ${data.booking_code}`);
      setCreateOpen(false);
      setNotes('');
      load();
    } catch (err) {
      toast.error('تعذّر إنشاء الحجز', translateAuthOrDbError(err));
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (b: Booking, status: BookingStatus) => {
    try {
      const { error } = await supabase.from('bookings').update({ status }).eq('id', b.id);
      if (error) throw error;
      await supabase.rpc('log_admin_action', {
        p_action: 'booking_updated',
        p_entity_type: 'booking',
        p_entity_id: b.id,
        p_entity_code: b.booking_code,
        p_details: { status },
      });
      toast.success('تم تحديث حالة الحجز');
      load();
    } catch (err) {
      toast.error('تعذّر التحديث', translateAuthOrDbError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">إدارة الحجوزات</h1>
          <p className="mt-1 text-sm text-softgray-text">
            ربط الطالب بالوحدة والمالك وتسجيل نسبة وقيمة العمولة.
          </p>
        </div>
        <Button
          variant="navy"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setCreateOpen(true)}
        >
          تسجيل حجز جديد
        </Button>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ التحميل...
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="لا توجد حجوزات مسجلة"
          description="يمكنك تسجيل أول حجز بعد الاتفاق بين الطالب والمالك."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[900px] text-right text-sm">
            <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
              <tr>
                <th className="px-4 py-3">رقم الحجز</th>
                <th className="px-4 py-3">الوحدة</th>
                <th className="px-4 py-3">الطالب</th>
                <th className="px-4 py-3">المالك</th>
                <th className="px-4 py-3">البداية</th>
                <th className="px-4 py-3">القيمة</th>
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
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-navy">{b.apartment?.title}</p>
                      <p className="font-latin text-softgray-text">{b.apartment?.apartment_code}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-navy">{b.student?.full_name}</p>
                      <p className="font-latin text-softgray-text">{b.student?.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-navy">{b.owner?.full_name}</p>
                      <p className="font-latin text-softgray-text">{b.owner?.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-softgray-text">
                      {formatArabicDate(b.start_date)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-navy latin-num">
                      {formatEGP(b.agreed_price)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-gold-hover latin-num">
                      {formatEGP(b.commission_amount)} ({b.commission_rate}%)
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <select
                          value={b.status}
                          onChange={(e) => updateStatus(b, e.target.value as BookingStatus)}
                          className="rounded border border-softgray-border bg-white px-1.5 py-1 text-[11px]"
                        >
                          {Object.entries(BOOKING_STATUS_META).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="تسجيل حجز جديد"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="الطالب" value={studentId} onChange={(e) => setStudentId(e.target.value)} required>
              <option value="">اختر الطالب...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.user_code})
                </option>
              ))}
            </Select>
            <Select
              label="الوحدة السكنية"
              value={apartmentId}
              onChange={(e) => handleApartmentChange(e.target.value)}
              required
            >
              <option value="">اختر الوحدة...</option>
              {apartments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.apartment_code} — {a.title}
                </option>
              ))}
            </Select>
            <Input
              label="تاريخ البداية"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <Input
              label="تاريخ النهاية (اختياري)"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Input
              label="السعر المتفق عليه (ج.م)"
              type="number"
              min={0}
              value={agreedPrice}
              onChange={(e) => setAgreedPrice(e.target.value)}
              required
            />
            <Select
              label="مدة الإيجار"
              value={rentalDuration}
              onChange={(e) => setRentalDuration(e.target.value as RentalDuration)}
            >
              {Object.entries(RENTAL_DURATION_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Input
              label="نسبة العمولة (%)"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
            />
            <div className="flex items-end pb-2 text-sm text-softgray-text">
              قيمة العمولة:{' '}
              <strong className="mr-1.5 font-latin text-gold-hover">
                {formatEGP(((Number(agreedPrice) || 0) * (Number(commissionRate) || 0)) / 100)}
              </strong>
            </div>
          </div>
          <Textarea
            label="ملاحظات"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="navy" loading={saving}>
              حفظ الحجز
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
