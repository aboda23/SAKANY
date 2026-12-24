import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck2, MessageSquareText, Save, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import type { Booking, ContactRequest } from '../../types/database';
import {
  BOOKING_STATUS_META,
  CONTACT_REQUEST_STATUS_META,
  GENDER_LABELS,
} from '../../lib/constants';
import { formatArabicDate, formatEGP, translateAuthOrDbError } from '../../lib/formatters';
import { profileUpdateSchema } from '../../lib/validators';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';

export const StudentProfilePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [gender, setGender] = useState<'male' | 'female'>(profile?.gender || 'male');
  const [saving, setSaving] = useState(false);

  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name);
    setPhone(profile.phone);
    setGender(profile.gender);

    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        const [{ data: reqData }, { data: bkgData }] = await Promise.all([
          supabase
            .from('contact_requests')
            .select('*, apartment:apartments(id, apartment_code, title, city, district, rental_price, rental_duration, pricing_unit)')
            .eq('student_id', profile.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('bookings')
            .select('*, apartment:apartments(id, apartment_code, title, city, district)')
            .eq('student_id', profile.id)
            .order('created_at', { ascending: false }),
        ]);

        setRequests((reqData as ContactRequest[]) || []);
        setBookings((bkgData as Booking[]) || []);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const parsed = profileUpdateSchema.safeParse({ full_name: fullName, phone, gender });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'بيانات غير صالحة');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: parsed.data.full_name,
          phone: parsed.data.phone,
          gender: parsed.data.gender,
        })
        .eq('id', profile.id);
      if (error) throw error;
      await refreshProfile();
      toast.success('تم تحديث بياناتك بنجاح');
    } catch (err) {
      toast.error('تعذّر التحديث', translateAuthOrDbError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="py-10 lg:py-12">
      <div className="container-page space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-softgray-border pb-5">
          <div>
            <p className="section-eyebrow">حساب الطالب</p>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-navy">
              ملفي الشخصي وطلباتي
            </h1>
          </div>
          {profile?.user_code && (
            <Badge tone="navy" className="font-latin px-3 py-1">
              {profile.user_code}
            </Badge>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Profile Form */}
          <div className="lg:col-span-4">
            <form onSubmit={handleSaveProfile} className="card-surface space-y-4 p-6">
              <div className="flex items-center gap-3 border-b border-softgray-border pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-navy">البيانات الأساسية</h2>
                  <p className="text-xs text-softgray-text">
                    {profile ? GENDER_LABELS[profile.gender] : ''}
                  </p>
                </div>
              </div>

              <Input
                label="الاسم الكامل"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="رقم الموبايل"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <Select
                label="النوع"
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female')}
              >
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </Select>

              <Button
                type="submit"
                variant="navy"
                fullWidth
                loading={saving}
                leftIcon={<Save className="h-4 w-4" />}
              >
                حفظ التغييرات
              </Button>
            </form>
          </div>

          {/* History */}
          <div className="space-y-8 lg:col-span-8">
            {/* Contact Requests */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <MessageSquareText className="h-5 w-5 text-primary" />
                <h2 className="font-display text-lg font-bold text-navy">سجل طلبات التواصل</h2>
              </div>

              {loadingHistory ? (
                <div className="card-surface p-8 text-center text-sm text-softgray-text">
                  جارٍ تحميل الطلبات...
                </div>
              ) : requests.length === 0 ? (
                <EmptyState
                  title="لا توجد طلبات تواصل بعد"
                  description="عندما تتواصل مع إدارة سَكَني بخصوص أي وحدة، سيظهر سجل الطلب هنا برقم مرجعي."
                  action={
                    <Link to="/explore">
                      <Button variant="navy" size="sm">
                        استكشف السكن المتاح
                      </Button>
                    </Link>
                  }
                />
              ) : (
                <div className="card-surface overflow-x-auto">
                  <table className="w-full min-w-[600px] text-right text-sm">
                    <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
                      <tr>
                        <th className="px-4 py-3">رقم الطلب</th>
                        <th className="px-4 py-3">الوحدة</th>
                        <th className="px-4 py-3">التاريخ</th>
                        <th className="px-4 py-3">الحالة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-softgray-border">
                      {requests.map((req) => {
                        const statusMeta = CONTACT_REQUEST_STATUS_META[req.status];
                        return (
                          <tr key={req.id} className="hover:bg-offwhite/50">
                            <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                              {req.request_code}
                            </td>
                            <td className="px-4 py-3.5">
                              {req.apartment ? (
                                <Link
                                  to={`/listings/${req.apartment.apartment_code}`}
                                  className="font-medium text-primary hover:underline"
                                >
                                  {req.apartment.title}
                                </Link>
                              ) : (
                                '—'
                              )}
                              {req.apartment && (
                                <p className="text-xs text-softgray-text">
                                  {req.apartment.apartment_code} · {req.apartment.city}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-softgray-text">
                              {formatArabicDate(req.created_at)}
                            </td>
                            <td className="px-4 py-3.5">
                              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Bookings */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <CalendarCheck2 className="h-5 w-5 text-primary" />
                <h2 className="font-display text-lg font-bold text-navy">سجل الحجوزات</h2>
              </div>

              {loadingHistory ? (
                <div className="card-surface p-8 text-center text-sm text-softgray-text">
                  جارٍ تحميل الحجوزات...
                </div>
              ) : bookings.length === 0 ? (
                <EmptyState
                  title="لا توجد حجوزات مسجلة"
                  description="عند تأكيد أي حجز عبر إدارة سَكَني سيظهر هنا بكل تفاصيله."
                />
              ) : (
                <div className="card-surface overflow-x-auto">
                  <table className="w-full min-w-[600px] text-right text-sm">
                    <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
                      <tr>
                        <th className="px-4 py-3">رقم الحجز</th>
                        <th className="px-4 py-3">الوحدة</th>
                        <th className="px-4 py-3">تاريخ البداية</th>
                        <th className="px-4 py-3">السعر المتفق عليه</th>
                        <th className="px-4 py-3">الحالة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-softgray-border">
                      {bookings.map((bkg) => {
                        const statusMeta = BOOKING_STATUS_META[bkg.status];
                        return (
                          <tr key={bkg.id} className="hover:bg-offwhite/50">
                            <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                              {bkg.booking_code}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-medium text-navy">{bkg.apartment?.title || '—'}</p>
                              <p className="font-latin text-xs text-softgray-text">
                                {bkg.apartment?.apartment_code}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-softgray-text">
                              {formatArabicDate(bkg.start_date)}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-navy latin-num">
                              {formatEGP(bkg.agreed_price)}
                            </td>
                            <td className="px-4 py-3.5">
                              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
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
        </div>
      </div>
    </div>
  );
};
