import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Lock, MessageCircle } from 'lucide-react';
import type { PublicApartment } from '../../types/database';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { usePlatformSettings } from '../../hooks/usePlatformSettings';
import { supabase } from '../../lib/supabase';
import {
  buildListingWhatsAppMessage,
  buildWhatsAppLink,
  formatPricePeriod,
  translateAuthOrDbError,
} from '../../lib/formatters';

interface ContactRequestModalProps {
  open: boolean;
  onClose: () => void;
  listing: PublicApartment;
}

export const ContactRequestModal: React.FC<ContactRequestModalProps> = ({
  open,
  onClose,
  listing,
}) => {
  const { user, profile, isStudent } = useAuth();
  const { settings } = usePlatformSettings();
  const toast = useToast();

  const [preferredMoveIn, setPreferredMoveIn] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<{
    requestCode: string;
    whatsappUrl: string;
  } | null>(null);

  const handleClose = () => {
    setCreatedRequest(null);
    setPreferredMoveIn('');
    setMessage('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    setSubmitting(true);
    try {
      // Security note: owner_id is automatically derived by DB trigger
      // from apartments.owner_id, and student_id is enforced as auth.uid().
      const { data, error } = await supabase
        .from('contact_requests')
        .insert({
          student_id: user.id,
          apartment_id: listing.id,
          owner_id: user.id, // Overwritten authoritatively by trigger enforce_contact_request_integrity
          preferred_move_in: preferredMoveIn || null,
          message: message.trim() || null,
          whatsapp_opened_at: new Date().toISOString(),
        })
        .select('request_code')
        .single();

      if (error) throw error;

      const waMessage = buildListingWhatsAppMessage({
        requestCode: data.request_code,
        apartmentCode: listing.apartment_code,
        title: listing.title,
        city: listing.city,
        district: listing.district,
        price: listing.rental_price,
        duration: listing.rental_duration,
        unit: listing.pricing_unit,
        studentName: profile.full_name,
        preferredMoveIn: preferredMoveIn || null,
        note: message,
      });

      const whatsappUrl = buildWhatsAppLink(settings.whatsapp_number, waMessage);

      setCreatedRequest({ requestCode: data.request_code, whatsappUrl });
      toast.success('تم تسجيل طلب التواصل بنجاح', `رقم الطلب: ${data.request_code}`);

      // Open WhatsApp in a new tab with the pre-filled message
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error('تعذّر إرسال الطلب', translateAuthOrDbError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="تواصل مع إدارة سَكَني"
      subtitle={`${listing.apartment_code} — ${listing.title}`}
      size="md"
    >
      {createdRequest ? (
        <div className="space-y-5 py-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-navy">
              تم تسجيل طلبك بنجاح
            </h3>
            <p className="mt-1.5 text-sm text-softgray-text">
              احتفظ برقم الطلب التالي للمتابعة مع فريق إدارة سَكَني:
            </p>
            <div className="mt-3 inline-flex items-center rounded-lg border border-gold/40 bg-gold-soft px-4 py-2 font-latin text-base font-bold text-navy">
              {createdRequest.requestCode}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-softgray-text">
            حفاظًا على خصوصية الطرفين، تتولى إدارة سَكَني التواصل مع المالك والتنسيق معك دون مشاركة
            أرقام الهواتف تلقائيًا.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href={createdRequest.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="success"
                leftIcon={<MessageCircle className="h-4 w-4" />}
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                فتح واتساب الإدارة
              </Button>
            </a>
            <Button variant="outline" onClick={handleClose}>
              إغلاق
            </Button>
          </div>
        </div>
      ) : !user || !profile ? (
        <div className="space-y-4 py-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-bold text-navy">
            سجّل الدخول كطالب لإرسال طلب تواصل
          </h3>
          <p className="text-sm leading-relaxed text-softgray-text">
            لتسجيل رقم طلب خاص بك وربطه بالوحدة وحفظه في حسابك، يرجى تسجيل الدخول أو إنشاء حساب
            طالب في خطوات بسيطة.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center pt-1">
            <Link to="/login" onClick={onClose}>
              <Button variant="navy">تسجيل الدخول</Button>
            </Link>
            <Link to="/register?role=student" onClick={onClose}>
              <Button variant="outline">إنشاء حساب طالب</Button>
            </Link>
          </div>
        </div>
      ) : !isStudent ? (
        <div className="space-y-4 py-3 text-center">
          <p className="text-sm leading-relaxed text-softgray-text">
            إرسال طلبات حجز والتواصل مع الإدارة متاح من خلال حسابات الطلاب فقط.
          </p>
          <Button variant="outline" onClick={handleClose}>
            حسنًا
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg border border-softgray-border bg-offwhite p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-navy">{listing.title}</span>
              <span className="font-latin text-xs font-semibold text-primary">
                {listing.apartment_code}
              </span>
            </div>
            <p className="mt-1 text-xs text-softgray-text">
              {listing.city} — {listing.district} ·{' '}
              {formatPricePeriod(listing.rental_price, listing.rental_duration, listing.pricing_unit)}
            </p>
          </div>

          <Input
            label="تاريخ الانتقال المفضّل (اختياري)"
            type="date"
            value={preferredMoveIn}
            onChange={(e) => setPreferredMoveIn(e.target.value)}
          />

          <Textarea
            label="ملاحظاتك أو استفسارك (اختياري)"
            rows={3}
            placeholder="مثال: أبحث عن سرير في غرفة هادئة بداية من الشهر القادم..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="rounded-lg border border-primary/15 bg-primary-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-navy">
            عند الإرسال سيتم إنشاء رقم طلب رسمي وحفظه في سجلّك، ثم فتح واتساب إدارة سَكَني برسالة
            مجهزة تلقائيًا. رقم المالك لا يظهر مباشرة حفاظًا على الخصوصية.
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={handleClose}>
              إلغاء
            </Button>
            <Button
              type="submit"
              variant="navy"
              loading={submitting}
              leftIcon={<MessageCircle className="h-4 w-4" />}
            >
              إرسال الطلب وفتح واتساب
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
