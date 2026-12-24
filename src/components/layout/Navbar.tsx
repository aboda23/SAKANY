import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../lib/constants';

const NAV_LINKS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/explore', label: 'استكشف السكن' },
  { to: '/how-it-works', label: 'كيف تعمل سكني؟' },
  { to: '/about', label: 'عن سكني' },
  { to: '/contact', label: 'تواصل معنا' },
];

export const Navbar: React.FC = () => {
  const { user, profile, isSuperAdmin, isOwner, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardPath = isSuperAdmin
    ? '/admin'
    : isOwner
      ? '/owner'
      : '/student/profile';

  const dashboardLabel = isSuperAdmin
    ? 'لوحة الإدارة العليا'
    : isOwner
      ? 'لوحة المالك'
      : 'حسابي وطلباتي';

  const handleSignOut = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-softgray-border/80 bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <BrandLogo variant="dark" size="md" />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-soft text-navy font-semibold'
                      : 'text-softgray-text hover:bg-softgray/60 hover:text-navy'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {user && profile ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-lg border border-softgray-border bg-white px-3 py-1.5 text-right transition hover:border-primary/40"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-navy text-xs font-bold text-white">
                  {profile.full_name.trim().charAt(0)}
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="max-w-[130px] truncate text-sm font-semibold text-navy">
                    {profile.full_name}
                  </span>
                  <span className="text-[11px] text-softgray-text">
                    {ROLE_LABELS[profile.role]}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-softgray-muted" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute left-0 z-20 mt-2 w-56 rounded-xl border border-softgray-border bg-white p-1.5 shadow-elevated">
                    <Link
                      to={dashboardPath}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-navy transition hover:bg-softgray"
                    >
                      {isSuperAdmin ? (
                        <ShieldCheck className="h-4 w-4 text-gold-hover" />
                      ) : isOwner ? (
                        <LayoutDashboard className="h-4 w-4 text-primary" />
                      ) : (
                        <User className="h-4 w-4 text-primary" />
                      )}
                      {dashboardLabel}
                    </Link>
                    <div className="my-1 border-t border-softgray-border" />
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      تسجيل الخروج
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-sm">
                  تسجيل الدخول
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="navy" size="sm" className="text-sm">
                  إنشاء حساب
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-softgray-border text-navy lg:hidden"
          aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-softgray-border bg-white lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary-soft font-semibold text-navy'
                      : 'text-softgray-text hover:bg-softgray hover:text-navy'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="mt-3 border-t border-softgray-border pt-4 flex flex-col gap-2">
              {user && profile ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="navy" fullWidth>
                      {dashboardLabel}
                    </Button>
                  </Link>
                  <Button variant="outline" fullWidth onClick={handleSignOut}>
                    تسجيل الخروج
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" fullWidth>
                      تسجيل الدخول
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="navy" fullWidth>
                      إنشاء حساب
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
