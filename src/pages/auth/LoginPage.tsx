import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, GraduationCap, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { loginSchema } from '../../lib/validators';
import { DEMO_ACCOUNTS } from '../../lib/demoClient';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export const LoginPage: React.FC = () => {
  const { signIn, isPreviewMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || null;

  const navigateForRole = (targetEmail: string) => {
    if (from && from !== '/') {
      navigate(from, { replace: true });
      return;
    }
    const lower = targetEmail.toLowerCase();
    if (lower === 'admin@sakany.eg') navigate('/admin', { replace: true });
    else if (lower === 'owner@sakany.eg') navigate('/owner', { replace: true });
    else navigate('/explore', { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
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
    const { error } = await signIn(parsed.data.email, parsed.data.password);
    setLoading(false);

    if (error) {
      setFormError(error);
      return;
    }

    toast.success('تم تسجيل الدخول بنجاح');
    navigateForRole(parsed.data.email);
  };

  const quickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setFormError(null);
    setLoading(true);
    const { error } = await signIn(demoEmail, demoPassword);
    setLoading(false);
    if (error) {
      setFormError(error);
      return;
    }
    toast.success('تم الدخول بالحساب التجريبي');
    navigateForRole(demoEmail);
  };

  return (
    <div className="grid min-h-screen bg-offwhite lg:grid-cols-12">
      {/* Form Column */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <BrandLogo variant="dark" size="md" />

          <h1 className="mt-7 font-display text-2xl font-extrabold text-navy sm:text-3xl">
            تسجيل الدخول
          </h1>
          <p className="mt-2 text-sm text-softgray-text">
            أدخل بياناتك للوصول إلى حسابك في سكني.
          </p>

          {formError && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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

            <Input
              label="كلمة المرور"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              startIcon={<Lock className="h-4 w-4" />}
              required
            />

            <Button type="submit" variant="navy" size="lg" fullWidth loading={loading}>
              دخول
            </Button>
          </form>

          {/* Local Preview Mode Quick Demo Accounts (ONLY shown when Supabase .env is absent) */}
          {isPreviewMode && (
            <div className="mt-6 rounded-xl border border-gold/40 bg-gold-soft/60 p-4">
              <p className="text-xs font-bold text-navy">
                حسابات تجريبية للمعاينة المحلية (كلمة المرور: <code dir="ltr" className="font-latin">Sakany123!</code>)
              </p>
              <div className="mt-3 space-y-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon =
                    acc.role === 'super_admin'
                      ? ShieldCheck
                      : acc.role === 'owner'
                        ? Building2
                        : GraduationCap;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      disabled={loading}
                      onClick={() => quickDemoLogin(acc.email, acc.password)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg border border-softgray-border bg-white px-3.5 py-2.5 text-right transition hover:border-primary/50 hover:bg-primary-soft/40 disabled:opacity-60"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-gold">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-xs font-bold text-navy">{acc.label}</span>
                          <span className="block font-latin text-[11px] text-softgray-text">
                            {acc.email}
                          </span>
                        </span>
                      </span>
                      <span className="text-[11px] font-semibold text-primary">دخول</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-softgray-text">
            ليس لديك حساب؟{' '}
            <Link to="/register" className="font-semibold text-primary hover:text-navy hover:underline">
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>

      {/* Editorial Brand Column */}
      <div className="relative hidden lg:block lg:col-span-6">
        <img
          src="/images/auth-residence.jpg"
          alt="مبنى سكني معاصر في القاهرة"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/40 to-navy-dark/20" />
        <div className="absolute top-10 right-10">
          <img
            src="/images/sakany-logo.jpg"
            alt="شعار سكني"
            className="h-24 w-24 rounded-2xl object-cover shadow-elevated ring-2 ring-white/20"
          />
        </div>
        <div className="absolute bottom-12 right-12 left-12 text-white">
          <p className="text-xs font-semibold tracking-wider text-gold">
            سكني | سكن الطلاب
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold leading-snug">
            تجربة سكن جامعي منظمة تحفظ وقتك وخصوصية بياناتك.
          </h2>
          <p className="mt-2 text-sm text-slate-200">
            تُراجَع الإعلانات قبل النشر، وتتم إدارة طلبات التواصل عبر فريق سكني.
          </p>
        </div>
      </div>
    </div>
  );
};
