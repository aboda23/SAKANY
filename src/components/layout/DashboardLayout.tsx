import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  ClipboardCheck,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { SetupBanner } from '../ui/SetupBanner';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../lib/constants';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  badgeCount?: number;
}

interface DashboardLayoutProps {
  mode: 'owner' | 'admin';
  pendingApprovalsCount?: number;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  mode,
  pendingApprovalsCount = 0,
}) => {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const ownerItems: NavItem[] = [
    { to: '/owner', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
    { to: '/owner/listings', label: 'إعلاناتي', icon: Building2 },
    { to: '/owner/requests', label: 'طلبات التواصل', icon: MessageSquareText },
    { to: '/owner/bookings', label: 'الحجوزات والعمولات', icon: CalendarCheck2 },
    { to: '/owner/profile', label: 'الملف الشخصي', icon: User },
  ];

  const adminItems: NavItem[] = [
    { to: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard, end: true },
    {
      to: '/admin/approvals',
      label: 'طلبات المراجعة',
      icon: ClipboardCheck,
      badgeCount: pendingApprovalsCount,
    },
    { to: '/admin/listings', label: 'إدارة الإعلانات', icon: Building2 },
    { to: '/admin/users', label: 'المستخدمون', icon: Users },
    { to: '/admin/requests', label: 'طلبات التواصل', icon: MessageSquareText },
    { to: '/admin/bookings', label: 'الحجوزات', icon: CalendarCheck2 },
    { to: '/admin/commissions', label: 'العمولات والمدفوعات', icon: Wallet },
    { to: '/admin/logs', label: 'سجل النشاط', icon: History },
    { to: '/admin/settings', label: 'إعدادات المنصة', icon: Settings },
  ];

  const items = mode === 'admin' ? adminItems : ownerItems;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
        <BrandLogo variant="light" size="sm" to={mode === 'admin' ? '/admin' : '/owner'} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="إغلاق القائمة"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-gold-muted">
            {mode === 'admin' ? 'صلاحية الإدارة العليا' : 'حساب مالك / وسيط'}
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-white">
            {profile?.full_name || 'مستخدم'}
          </p>
          {profile?.user_code && (
            <p className="mt-0.5 font-latin text-[11px] text-slate-300">{profile.user_code}</p>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="قائمة لوحة التحكم">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-navy shadow-subtle'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-navy-dark latin-num">
                  {item.badgeCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للموقع الرئيسي
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-offwhite">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-dark/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 z-10 w-72 max-w-[85vw] shadow-elevated">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <SetupBanner />
        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-softgray-border bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-softgray-border text-navy lg:hidden"
              aria-label="فتح القائمة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="font-display text-sm font-bold text-navy sm:text-base">
                {mode === 'admin' ? 'مركز إدارة سَكَني' : 'مساحة المالك'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-md border border-softgray-border bg-offwhite px-2.5 py-1 text-xs font-medium text-softgray-text sm:inline-flex">
              {profile ? ROLE_LABELS[profile.role] : ''}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
