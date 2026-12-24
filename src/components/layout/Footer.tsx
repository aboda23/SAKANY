import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { usePlatformSettings } from '../../hooks/usePlatformSettings';
import { buildWhatsAppLink } from '../../lib/formatters';

export const Footer: React.FC = () => {
  const { settings } = usePlatformSettings();
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsapp_number,
    'مرحبًا إدارة سَكَني، لدي استفسار بخصوص المنصة.'
  );

  return (
    <footer className="border-t border-navy-light bg-navy text-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <BrandLogo variant="light" size="md" />
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              منصة سكن جامعي مصممة للسوق المصري؛ نساعد الطلاب في الوصول إلى خيارات سكن منظمة
              وواضحة، ونعمل على مراجعة الإعلانات قبل نشرها بالتنسيق مع فريق الإدارة.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-display text-sm font-bold text-white">روابط المنصة</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/explore" className="transition hover:text-gold-muted">
                  استكشف السكن المتاح
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="transition hover:text-gold-muted">
                  كيف تعمل سكني؟
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-gold-muted">
                  عن سكني
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-gold-muted">
                  تواصل معنا
                </Link>
              </li>
            </ul>
          </div>

          {/* For Users */}
          <div>
            <h3 className="font-display text-sm font-bold text-white">الحسابات</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/register?role=student" className="transition hover:text-gold-muted">
                  إنشاء حساب طالب
                </Link>
              </li>
              <li>
                <Link to="/register?role=owner" className="transition hover:text-gold-muted">
                  أضف شقتك كمالك أو وسيط
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-gold-muted">
                  تسجيل الدخول
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-bold text-white">التواصل مع الإدارة</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition hover:text-gold-muted"
                >
                  <MessageCircle className="h-4 w-4 text-gold" />
                  <span>واتساب الإدارة الرسمية</span>
                </a>
              </li>
              {settings.support_phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-gold" />
                  <span className="latin-num">{settings.support_phone}</span>
                </li>
              )}
              {settings.support_email && (
                <li>
                  <a
                    href={`mailto:${settings.support_email}`}
                    className="inline-flex items-center gap-2.5 transition hover:text-gold-muted"
                  >
                    <Mail className="h-4 w-4 text-gold" />
                    <span className="font-latin text-xs">{settings.support_email}</span>
                  </a>
                </li>
              )}
              {settings.office_address && (
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-gold" />
                  <span>{settings.office_address}</span>
                </li>
              )}
            </ul>

            {(settings.facebook_url || settings.instagram_url || settings.linkedin_url) && (
              <div className="mt-5 flex items-center gap-3 text-xs text-slate-300">
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/15 px-2.5 py-1 transition hover:border-gold hover:text-gold-muted"
                  >
                    Facebook
                  </a>
                )}
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/15 px-2.5 py-1 transition hover:border-gold hover:text-gold-muted"
                  >
                    Instagram
                  </a>
                )}
                {settings.linkedin_url && (
                  <a
                    href={settings.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/15 px-2.5 py-1 transition hover:border-gold hover:text-gold-muted"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} سَكَني | SAKANY. جميع الحقوق محفوظة.</p>
          <p className="text-center sm:text-left">
            تُراجَع الإعلانات قبل النشر للتأكد من اكتمال البيانات، ويُنصح بالمعاينة قبل أي التزام مالي.
          </p>
        </div>
      </div>
    </footer>
  );
};
