import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { usePlatformSettings } from '../../hooks/usePlatformSettings';
import { buildWhatsAppLink } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';

export const ContactPage: React.FC = () => {
  const { settings } = usePlatformSettings();
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsapp_number,
    'مرحبًا إدارة سَكَني، أحتاج إلى مساعدة بخصوص السكن الجامعي.'
  );

  return (
    <div className="py-12 lg:py-16">
      <div className="container-page max-w-4xl">
        <div className="text-center">
          <p className="section-eyebrow justify-center">فريق الدعم والإدارة</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            تواصل مع إدارة سَكَني
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-softgray-text">
            سواء كنت طالبًا تبحث عن سكن مناسب أو مالكًا ترغب في عرض وحدتك، يسعد فريقنا بمساعدتك.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <div className="card-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-navy">واتساب الإدارة الرسمية</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-softgray-text">
              أسرع وسيلة لمتابعة طلبات السكن وتنسيق المعاينات أو الاستفسار عن الإعلانات.
            </p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-5 block">
              <Button variant="success" fullWidth leftIcon={<MessageCircle className="h-4 w-4" />}>
                بدء محادثة واتساب
              </Button>
            </a>
          </div>

          <div className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-navy">بيانات التواصل</h2>
            {settings.support_phone && (
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-softgray-text">رقم الدعم</p>
                  <p className="font-latin text-sm font-semibold text-navy">
                    {settings.support_phone}
                  </p>
                </div>
              </div>
            )}
            {settings.support_email && (
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-softgray-text">البريد الإلكتروني</p>
                  <a
                    href={`mailto:${settings.support_email}`}
                    className="font-latin text-sm font-semibold text-primary hover:underline"
                  >
                    {settings.support_email}
                  </a>
                </div>
              </div>
            )}
            {settings.office_address && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-softgray-text">الموقع</p>
                  <p className="text-sm font-medium text-navy">{settings.office_address}</p>
                </div>
              </div>
            )}
            {settings.working_hours && (
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-softgray-text">ساعات العمل</p>
                  <p className="text-sm font-medium text-navy">{settings.working_hours}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
