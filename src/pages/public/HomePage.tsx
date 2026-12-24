import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  ClipboardCheck,
  FileText,
  HeadphonesIcon,
  Layers,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { SearchHeroBar } from '../../components/listings/SearchHeroBar';
import { ListingGrid } from '../../components/listings/ListingGrid';
import { Button } from '../../components/ui/Button';
import { usePublicListings } from '../../hooks/useListings';

const TRUST_ITEMS = [
  {
    icon: ClipboardCheck,
    title: 'إعلانات تتم مراجعتها قبل النشر',
    desc: 'كل إعلان يمر بمراجعة من فريق سَكَني للتأكد من وضوح البيانات قبل ظهوره للطلاب.',
  },
  {
    icon: FileText,
    title: 'بيانات واضحة وتفاصيل منظمة',
    desc: 'عرض دقيق للسعة الإجمالية، عدد الساكنين، الأماكن المتاحة، المدة، ووحدة التسعير.',
  },
  {
    icon: HeadphonesIcon,
    title: 'فريق إدارة لمساعدتك في التواصل',
    desc: 'تواصل مباشر مع إدارة سَكَني للتنسيق بين الطالب والمالك دون مشاركة الأرقام تلقائيًا.',
  },
  {
    icon: Layers,
    title: 'تجربة سهلة للطلاب وأصحاب السكن',
    desc: 'واجهة منظمة للبحث والمقارنة للطلاب، ولوحة تحكم واضحة للملاك لإدارة وحداتهم.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'ابحث وقارن بوضوح',
    desc: 'اختر المدينة والمنطقة ونوع السكن ومدة الإيجار لمشاهدة الخيارات المنشورة بتفاصيل كاملة.',
  },
  {
    step: '02',
    icon: FileText,
    title: 'أرسل طلب تواصل للإدارة',
    desc: 'عند العثور على وحدة مناسبة، يتم إنشاء رقم طلب رسمي وتحويلك إلى واتساب إدارة سَكَني.',
  },
  {
    step: '03',
    icon: UserCheck,
    title: 'التنسيق وترتيب المعاينة',
    desc: 'يتواصل فريقنا مع المالك لتأكيد التوافر وتنسيق المعاينة وحفظ خصوصية الطرفين.',
  },
];

const WHY_SAKANY = [
  {
    icon: Lock,
    title: 'خصوصية أرقام التواصل',
    desc: 'لا تُعرض أرقام الملاك للعامة ولا تُشارك أرقام الطلاب تلقائيًا؛ التنسيق يتم عبر الإدارة.',
  },
  {
    icon: ShieldCheck,
    title: 'مسار مراجعة واضح للإعلانات',
    desc: 'نوضّح للطلاب أننا نراجع الإعلانات من حيث اكتمال المعلومات قبل النشر، ونشجع دائمًا على المعاينة قبل الدفع.',
  },
  {
    icon: Building2,
    title: 'تمييز دقيق للسعة والتوافر',
    desc: 'نفصل بوضوح بين السعة الكلية للشقة، عدد الساكنين الحاليين، وعدد الأماكن المتاحة فعليًا.',
  },
];

export const HomePage: React.FC = () => {
  const {
    listings: latestListings,
    loading: latestLoading,
    error: latestError,
    refetch: refetchLatest,
  } = usePublicListings({ limit: 6, filters: { sort: 'newest' } });

  const {
    listings: featuredListings,
    loading: featuredLoading,
    error: featuredError,
    refetch: refetchFeatured,
  } = usePublicListings({ featuredOnly: true, limit: 3 });

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative border-b border-softgray-border bg-white">
        <div className="container-page py-12 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Editorial Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold-soft px-3.5 py-1 text-xs font-semibold text-navy">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-hover" />
                منصة السكن الجامعي في مصر
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.2] text-navy sm:text-4xl lg:text-[46px]">
                مكانك الجديد يبدأ من هنا.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-[1.85] text-softgray-text sm:text-[17px]">
                اكتشف سكنك الجامعي بسهولة، واستكشف اختيارات سكن متنوعة بتفاصيل واضحة، ومساعدة من
                فريق سكني في رحلة البحث والحجز.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/explore">
                  <Button
                    variant="navy"
                    size="lg"
                    rightIcon={<ArrowLeft className="h-4 w-4" />}
                  >
                    اكتشف السكن المتاح
                  </Button>
                </Link>
                <Link to="/register?role=owner">
                  <Button variant="outline" size="lg">
                    أضف شقتك الآن
                  </Button>
                </Link>
              </div>
            </div>

            {/* Hero Architectural Photograph */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-softgray-border bg-softgray shadow-elevated">
                <img
                  src="/images/hero-apartment.jpg"
                  alt="شقة طلابية عصرية مضيئة في القاهرة"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-white/60 bg-white/95 px-4 py-3 backdrop-blur-md">
                  <div>
                    <p className="text-xs font-bold text-navy">
                      مراجعة منظمة قبل النشر
                    </p>
                    <p className="mt-0.5 text-[11px] text-softgray-text">
                      شقق كاملة · غرف فردية ومشتركة · أسرّة
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-gold">
                    <ClipboardCheck className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-10 lg:mt-12">
            <SearchHeroBar />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-softgray-border bg-offwhite py-12">
        <div className="container-page">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-softgray-border bg-white p-5 shadow-subtle"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-sm font-bold text-navy">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-softgray-text">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED LISTINGS (rendered cleanly when present or empty-state aware) */}
      {(featuredLoading || featuredListings.length > 0) && (
        <section className="border-b border-softgray-border bg-white py-16">
          <div className="container-page">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="section-eyebrow">
                  <Sparkles className="h-3.5 w-3.5" />
                  اختيارات الإدارة
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-navy sm:text-3xl">
                  سكن مميز
                </h2>
              </div>
              <Link
                to="/explore?sort=featured"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-navy"
              >
                عرض جميع الإعلانات
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>

            <ListingGrid
              listings={featuredListings}
              loading={featuredLoading}
              error={featuredError}
              onRetry={refetchFeatured}
              skeletonCount={3}
            />
          </div>
        </section>
      )}

      {/* LATEST LISTINGS */}
      <section className="py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">تحديث مستمر</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-navy sm:text-3xl">
                أحدث إعلانات السكن
              </h2>
              <p className="mt-1.5 text-sm text-softgray-text">
                تظهر هنا الوحدات التي تمت مراجعتها والموافقة على نشرها فقط.
              </p>
            </div>
            <Link to="/explore">
              <Button variant="outline" size="sm" rightIcon={<ArrowLeft className="h-4 w-4" />}>
                تصفح الكل
              </Button>
            </Link>
          </div>

          <ListingGrid
            listings={latestListings}
            loading={latestLoading}
            error={latestError}
            onRetry={refetchLatest}
            emptyTitle="لا توجد إعلانات منشورة حاليًا"
            emptyDescription="بمجرد قيام أصحاب السكن بإضافة وحداتهم وموافقة إدارة سَكَني عليها، ستظهر هنا مباشرةً بتفاصيلها الكاملة."
            emptyAction={
              <Link to="/register?role=owner">
                <Button variant="navy" size="sm">
                  أضف أول وحدة سكنية
                </Button>
              </Link>
            }
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-softgray-border bg-white py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="section-eyebrow justify-center">خطوات بسيطة وواضحة</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-navy sm:text-3xl">
              كيف تعمل سكني؟
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-softgray-text sm:text-base">
              رحلة بحث وحجز منظمة تحفظ وقتك وخصوصية بياناتك منذ لحظة التصفح وحتى التنسيق للمعاينة.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-xl border border-softgray-border bg-offwhite/60 p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-latin text-3xl font-bold text-gold/60">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-softgray-text">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY SAKANY */}
      <section className="py-16">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="section-eyebrow">معايير الثقة والوضوح</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-navy sm:text-3xl">
                لماذا تختار سكني؟
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-softgray-text sm:text-base">
                صُمّمت سَكَني لتعالج الفوضى التي يواجهها الطالب عند البحث عن سكن جامعي؛ عبر عرض
                منظم للوحدات، وخصوصية كاملة لبيانات التواصل، ودور واضح لفريق الإدارة في المراجعة
                والتنسيق.
              </p>

              <div className="mt-7 space-y-5">
                {WHY_SAKANY.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-softgray-border bg-white text-primary shadow-subtle">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-navy">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-softgray-text sm:text-sm">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-softgray-border bg-white shadow-card">
                <img
                  src="/images/owner-interior.jpg"
                  alt="غرفة طلابية مجهزة ومشرقة للدراسة والراحة"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OWNER CTA */}
      <section className="pb-20">
        <div className="container-page">
          <div className="overflow-hidden rounded-2xl border border-navy bg-navy px-6 py-12 text-white shadow-elevated sm:px-12 lg:py-14">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-xs font-semibold tracking-wider text-gold-muted">
                  لأصحاب الشقق والوسطاء
                </p>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold sm:text-3xl">
                  لديك شقة أو غرفة مناسبة للطلاب؟
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  أضف وحدتك عبر لوحة تحكم مخصصة، وارفع صورها وتفاصيل السعة والتسعير بسهولة. يراجع
                  فريق سَكَني كل إعلان قبل نشره ويتولى التنسيق المبدئي مع الطلاب المهتمين دون عرض
                  رقمك الشخصي للعامة.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Link to="/register?role=owner">
                  <Button
                    variant="gold"
                    size="lg"
                    rightIcon={<ArrowLeft className="h-4 w-4" />}
                  >
                    سجّل كمالك أو وسيط
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
