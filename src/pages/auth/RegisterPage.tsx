import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, CheckCircle2, GraduationCap, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { registerSchema } from '../../lib/validators';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'student';

  const { signUp } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // Strictly ONLY two public account types: student | owner
  const [role, setRole] = useState<'student' | 'owner'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);

    const parsed = registerSchema.safeParse({
      role,
      full_name: fullName,
      phone,
      gender,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || '');
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setLoading(true);
    const { error, needsEmailConfirmation } = await signUp({
      role: parsed.data.role,
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
      gender: parsed.data.gender,
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setLoading(false);

    if (error) {
      setFormError(error);
      return;
    }

    if (needsEmailConfirmation) {
      setNeedsConfirm(true);
      toast.success('تم إنشاء الحساب', 'يرجى تأكيد بريدك الإلكتروني لإكمال الدخول.');
      return;
    }

    toast.success('مرحبًا بك في سَكَني', 'تم إنشاء حسابك بنجاح.');
    navigate(role === 'owner' ? '/owner' : '/explore', { replace: true });
  };

  if (needsConfirm) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-offwhite p-6">
        <div className="max-w-md rounded-xl border border-softgray-border bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-navy">
            تحقق من بريدك الإلكتروني
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-softgray-text">
            أرسلنا رابط تأكيد إلى <span className="font-latin font-semibold text-navy">{email}</span>.
            بعد الضغط عليه يمكنك تسجيل الدخول مباشرةً.
          </p>
          <Link to="/login" className="mt-6 block">
            <Button variant="navy" fullWidth>
              الانتقال لتسجيل الدخول
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-offwhite lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <BrandLogo variant="dark" size="md" />

          <h1 className="mt-7 font-display text-2xl font-extrabold text-navy sm:text-3xl">
            إنشاء حساب جديد
          </h1>
          <p className="mt-1.5 text-sm text-softgray-text">
            تسجيل بسيط وسريع — لا نطلب رقمًا قوميًا أو كارنيه جامعة أو أوراقًا رسمية.
          </p>

          {/* Public Account Type Selector (Strictly Student / Owner) */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex flex-col items-start rounded-xl border p-4 text-right transition ${
                role === 'student'
                  ? 'border-navy bg-navy text-white shadow-subtle'
                  : 'border-softgray-border bg-white text-navy hover:border-primary/40'
              }`}
            >
              <GraduationCap className={`h-5 w-5 ${role === 'student' ? 'text-gold' : 'text-primary'}`} />
              <span className="mt-2.5 font-display text-sm font-bold">طالب</span>
              <span className={`mt-0.5 text-[11px] ${role === 'student' ? 'text-slate-300' : 'text-softgray-text'}`}>
                أبحث عن سكن جامعي
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole('owner')}
              className={`flex flex-col items-start rounded-xl border p-4 text-right transition ${
                role === 'owner'
                  ? 'border-navy bg-navy text-white shadow-subtle'
                  : 'border-softgray-border bg-white text-navy hover:border-primary/40'
              }`}
            >
              <Building2 className={`h-5 w-5 ${role === 'owner' ? 'text-gold' : 'text-primary'}`} />
              <span className="mt-2.5 font-display text-sm font-bold">مالك / وسيط</span>
              <span className={`mt-0.5 text-[11px] ${role === 'owner' ? 'text-slate-300' : 'text-softgray-text'}`}>
                أرغب في عرض وحدة سكنية
              </span>
            </button>
          </div>

          {formError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Input
              label="الاسم الكامل"
              placeholder="الاسم الثلاثي"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.full_name}
              startIcon={<User className="h-4 w-4" />}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="رقم الموبايل"
                type="tel"
                dir="ltr"
                placeholder="01012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
                startIcon={<Phone className="h-4 w-4" />}
                required
              />

              <Select
                label="النوع"
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                error={errors.gender}
                required
              >
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </Select>
            </div>

            <Input
              label="البريد الإلكتروني"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              startIcon={<Mail className="h-4 w-4" />}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="كلمة المرور"
                type="password"
                autoComplete="new-password"
                placeholder="6 أحرف على الأقل"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                startIcon={<Lock className="h-4 w-4" />}
                required
              />

              <Input
                label="تأكيد كلمة المرور"
                type="password"
                autoComplete="new-password"
                placeholder="أعد كتابة كلمة المرور"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
                startIcon={<Lock className="h-4 w-4" />}
                required
              />
            </div>

            <p className="text-[11px] leading-relaxed text-softgray-text">
              يبقى رقم موبايلك خاصًا ولا يُعرض للعامة؛ يُستخدم فقط للتنسيق مع إدارة سَكَني.
            </p>

            <Button type="submit" variant="navy" size="lg" fullWidth loading={loading}>
              {role === 'owner' ? 'إنشاء حساب مالك / وسيط' : 'إنشاء حساب طالب'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-softgray-text">
            لديك حساب بالفعل؟{' '}
            <Link to="/login" className="font-semibold text-primary hover:text-navy hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden lg:block lg:col-span-6">
        <img
          src="/images/auth-residence.jpg"
          alt="واجهة معمارية سكنية في مصر"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-navy-dark/25 to-transparent" />
        <div className="absolute bottom-12 right-12 left-12 text-white">
          <p className="text-xs font-semibold tracking-wider text-gold-muted">
            خصوصية ومراجعة قبل النشر
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold leading-snug">
            منصة مصممة لبناء الثقة بين الطالب وصاحب السكن.
          </h2>
          <p className="mt-2 text-sm text-slate-200">
            كل حساب مرتبط بسجل منظم، وصلاحيات كل دور محمية على مستوى قاعدة البيانات.
          </p>
        </div>
      </div>
    </div>
  );
};
