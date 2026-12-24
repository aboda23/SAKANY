import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Eye, Lock, Scale } from 'lucide-react';
import { Button } from '../../components/ui/Button';

const PRINCIPLES = [
  {
    icon: ClipboardCheck,
    title: 'المراجعة قبل النشر',
    desc: 'لا يظهر أي إعلان للطلاب تلقائيًا؛ يراجع فريق سَكَني البيانات والصور للتأكد من وضوحها واكتمالها قبل الموافقة على النشر.',
  },
  {
    icon: Lock,
    title: 'حماية خصوصية الطرفين',
    desc: 'نحجب أرقام الهواتف الخاصة عن العرض العام؛ يتواصل فريق الإدارة مع الطالب والمالك لتنسيق الطلبات والمعاينات.',
  },
  {
    icon: Eye,
    title: 'الشفافية في العرض',
    desc: 'نوضح بدقة الفرق بين السعة الإجمالية للشقة، عدد الساكنين الحاليين، وعدد الأماكن المتاحة فعليًا لتفادي أي لبس.',
  },
  {
    icon: Scale,
    title: 'التزامات واقعية وواضحة',
    desc: 'نقدّم منصة منظمة لتسهيل الوصول والتنسيق، ولا نُطلق وعودًا بضمانات قانونية مطلقة دون تحقق فعلي. ننصح دائمًا بالمعاينة قبل التعاقد.',
  },
];

export const AboutPage: React.FC = () => (
  <div className="py-12 lg:py-16">
    <div className="container-page">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="section-eyebrow">عن سَكَني | SAKANY</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
            نُعيد تنظيم تجربة السكن الجامعي في مصر.
          </h1>
          <p className="mt-5 text-base leading-[1.85] text-softgray-text">
            انطلقت فكرة سَكَني من حاجة حقيقية يعيشها الطلاب المغتربون وأولياء أمورهم كل عام:
            صعوبة الوصول إلى إعلانات سكن منظمة بمعلومات واضحة، وكثرة الحسابات المجهولة والتواصل
            العشوائي.
          </p>
          <p className="mt-4 text-base leading-[1.85] text-softgray-text">
            تعمل منصتنا كجسر منظم بين الطالب والمالك أو الوسيط، حيث يراجع فريق الإدارة كل وحدة
            تُضاف إلى المنصة قبل نشرها، ويُدير التنسيق المبدئي بأسلوب يحفظ خصوصية الطرفين.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/explore">
              <Button variant="navy">استكشف السكن</Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline">تواصل معنا</Button>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-softgray-border bg-white shadow-card">
            <img
              src="/images/hero-apartment.jpg"
              alt="تصميم داخلي حديث لسكن جامعي في مصر"
              className="aspect-[16/11] w-full object-cover"
            />
          </div>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold text-navy">مبادئ عملنا</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="card-surface p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-navy">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-softgray-text sm:text-sm">
                  {p.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  </div>
);
