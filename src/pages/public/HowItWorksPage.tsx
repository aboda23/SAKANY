import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  MessageCircle,
  Search,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

const STUDENT_STEPS = [
  {
    icon: Search,
    title: 'استكشف الخيارات المتاحة',
    desc: 'استخدم فلاتر المدينة والمنطقة ونوع السكن ومدة الإيجار والسعر للوصول إلى الوحدات المنشورة فقط.',
  },
  {
    icon: UserPlus,
    title: 'أنشئ حساب طالب بسيط',
    desc: 'نطلب فقط الاسم الكامل، رقم الموبايل، النوع، والبريد الإلكتروني — دون أوراق رسمية أو بطاقة جامعة.',
  },
  {
    icon: MessageCircle,
    title: 'تواصل عبر إدارة سَكَني',
    desc: 'اضغط «تواصل مع إدارة سكني» لتسجيل رقم طلب رسمي والانتقال إلى واتساب الإدارة لتنسيق المعاينة.',
  },
];

const OWNER_STEPS = [
  {
    icon: Building2,
    title: 'سجّل كمالك أو وسيط وأضف وحدتك',
    desc: 'أدخل تفاصيل الشقة أو الغرف والأسرّة، وحدد السعة والساكنين الحاليين وارفع صور الوحدة.',
  },
  {
    icon: ClipboardCheck,
    title: 'مراجعة الإعلان قبل النشر',
    desc: 'يُحفظ الإعلان بحالة «قيد المراجعة» ولا يظهر للطلاب إلا بعد مراجعة فريق الإدارة والموافقة عليه.',
  },
  {
    icon: ShieldCheck,
    title: 'استقبال طلبات منسقة بأمان',
    desc: 'يتواصل فريق سَكَني معك عند وجود طلاب جادين؛ تبقى أرقام الطرفين محمية ولا تُعرض للعامة.',
  },
];

export const HowItWorksPage: React.FC = () => (
  <div className="py-12 lg:py-16">
    <div className="container-page">
      <div className="mx-auto max-w-2xl text-center">
        <p className="section-eyebrow justify-center">دليل الاستخدام</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">
          كيف تعمل سكني؟
        </h1>
        <p className="mt-3 text-base leading-relaxed text-softgray-text">
          صُمّمت المنصة لتنظيم رحلة البحث عن السكن الجامعي لكل من الطلاب وأصحاب الشقق مع دور واضح
          لفريق الإدارة في المراجعة والتنسيق.
        </p>
      </div>

      {/* Students */}
      <section className="mt-14">
        <div className="mb-6 flex items-center justify-between border-b border-softgray-border pb-3">
          <h2 className="font-display text-xl font-bold text-navy">للطلاب الباحثين عن سكن</h2>
          <Link to="/register?role=student" className="text-sm font-semibold text-primary hover:text-navy">
            إنشاء حساب طالب
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {STUDENT_STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-latin text-2xl font-bold text-gold/70">0{idx + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-softgray-text">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Owners */}
      <section className="mt-14">
        <div className="mb-6 flex items-center justify-between border-b border-softgray-border pb-3">
          <h2 className="font-display text-xl font-bold text-navy">لأصحاب الشقق والوسطاء</h2>
          <Link to="/register?role=owner" className="text-sm font-semibold text-primary hover:text-navy">
            إنشاء حساب مالك
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {OWNER_STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-latin text-2xl font-bold text-gold/70">0{idx + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-softgray-text">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-14 flex flex-wrap justify-center gap-3">
        <Link to="/explore">
          <Button variant="navy" size="lg">
            اكتشف السكن المتاح
          </Button>
        </Link>
        <Link to="/contact">
          <Button variant="outline" size="lg">
            تواصل مع فريق الإدارة
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
