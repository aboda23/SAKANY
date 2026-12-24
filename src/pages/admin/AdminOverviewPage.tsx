import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  MessageSquareText,
  Users,
  XCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { AdminDashboardStats, AdminLog, Apartment } from '../../types/database';
import { ADMIN_ACTION_LABELS } from '../../lib/constants';
import { formatArabicDateTime, formatEGP } from '../../lib/formatters';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export const AdminOverviewPage: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [pending, setPending] = useState<Apartment[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [{ data: statData }, { data: pendingData }, { data: logData }] = await Promise.all([
          supabase.rpc('get_admin_dashboard_stats'),
          supabase
            .from('apartments')
            .select('id, apartment_code, title, city, district, created_at, owner:profiles!apartments_owner_id_fkey(full_name, user_code)')
            .eq('status', 'pending_review')
            .order('created_at', { ascending: false })
            .limit(5),
          supabase
            .from('admin_logs')
            .select('*, actor:profiles!admin_logs_actor_id_fkey(full_name, user_code)')
            .order('created_at', { ascending: false })
            .limit(8),
        ]);

        if (statData) setStats(statData as AdminDashboardStats);
        setPending((pendingData as unknown as Apartment[]) || []);
        setLogs((logData as unknown as AdminLog[]) || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statCards = stats
    ? [
        { label: 'إجمالي الطلاب', value: stats.total_students, icon: GraduationCap, tone: 'bg-primary-soft text-primary' },
        { label: 'إجمالي الملاك والوسطاء', value: stats.total_owners, icon: Users, tone: 'bg-primary-soft text-primary' },
        { label: 'إجمالي الإعلانات', value: stats.total_listings, icon: Building2, tone: 'bg-softgray text-navy' },
        { label: 'الإعلانات المنشورة', value: stats.published_listings, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
        { label: 'بانتظار المراجعة', value: stats.pending_approvals, icon: ClipboardCheck, tone: 'bg-amber-50 text-amber-700' },
        { label: 'الإعلانات المرفوضة', value: stats.rejected_listings, icon: XCircle, tone: 'bg-red-50 text-red-700' },
        { label: 'طلبات التواصل', value: stats.contact_requests, icon: MessageSquareText, tone: 'bg-gold-soft text-gold-hover' },
        { label: 'الحجوزات المكتملة', value: stats.completed_bookings, icon: CalendarCheck2, tone: 'bg-emerald-50 text-emerald-700' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            لوحة الإدارة العليا
          </h1>
          <p className="mt-1 text-sm text-softgray-text">
            مؤشرات حية مباشرة من قاعدة البيانات دون أي أرقام ثابتة.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/approvals">
            <Button variant="gold" size="sm">
              مراجعة الطلبات ({stats?.pending_approvals ?? 0})
            </Button>
          </Link>
          <Link to="/admin/listings/new">
            <Button variant="navy" size="sm">
              إضافة إعلان مباشر
            </Button>
          </Link>
        </div>
      </div>

      {/* Pending Alert */}
      {stats && stats.pending_approvals > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/50 bg-gold-soft px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-navy">
                يوجد {stats.pending_approvals} إعلان بانتظار المراجعة والموافقة
              </p>
              <p className="text-xs text-softgray-text">
                هذه الإعلانات مخفية عن الطلاب حاليًا حتى يتم اعتمادها.
              </p>
            </div>
          </div>
          <Link to="/admin/approvals">
            <Button variant="navy" size="sm" rightIcon={<ArrowLeft className="h-4 w-4" />}>
              افتح قائمة المراجعة
            </Button>
          </Link>
        </div>
      )}

      {/* 8 Real DB-driven Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="card-surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-softgray-text">{c.label}</span>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${c.tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold text-navy latin-num">
                    {c.value}
                  </p>
                </div>
              );
            })}
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card-surface p-5">
            <p className="text-xs text-softgray-text">طلبات التواصل الجديدة</p>
            <p className="mt-1.5 font-display text-xl font-bold text-navy latin-num">
              {stats.new_contact_requests}
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs text-softgray-text">إجمالي الحجوزات المسجلة</p>
            <p className="mt-1.5 font-display text-xl font-bold text-navy latin-num">
              {stats.total_bookings}
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs text-softgray-text">إجمالي العمولات (مؤكد / مكتمل)</p>
            <p className="mt-1.5 font-display text-xl font-bold text-gold-hover latin-num">
              {formatEGP(stats.total_commissions)}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pending Queue Preview */}
        <section className="card-surface p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy">أحدث طلبات المراجعة</h2>
            <Link to="/admin/approvals" className="text-xs font-semibold text-primary hover:underline">
              عرض الكل
            </Link>
          </div>
          {pending.length === 0 ? (
            <p className="py-8 text-center text-sm text-softgray-text">
              لا توجد إعلانات معلّقة حاليًا.
            </p>
          ) : (
            <div className="divide-y divide-softgray-border">
              {pending.map((apt) => (
                <Link
                  key={apt.id}
                  to="/admin/approvals"
                  className="flex items-center justify-between gap-3 py-3 transition hover:bg-offwhite/60 rounded-lg px-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">{apt.title}</p>
                    <p className="text-xs text-softgray-text">
                      <span className="font-latin">{apt.apartment_code}</span> · {apt.city} —{' '}
                      {apt.district}
                    </p>
                  </div>
                  <Badge tone="warning">مراجعة</Badge>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Logs */}
        <section className="card-surface p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy">آخر إجراءات الإدارة</h2>
            <Link to="/admin/logs" className="text-xs font-semibold text-primary hover:underline">
              السجل الكامل
            </Link>
          </div>
          {logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-softgray-text">
              لا توجد سجلات نشاط بعد.
            </p>
          ) : (
            <div className="divide-y divide-softgray-border">
              {logs.map((log) => (
                <div key={log.id} className="py-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-navy">
                      {ADMIN_ACTION_LABELS[log.action] || log.action}
                    </span>
                    {log.entity_code && (
                      <span className="font-latin text-[11px] font-semibold text-primary">
                        {log.entity_code}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-softgray-text">
                    {log.actor?.full_name || 'النظام'} · {formatArabicDateTime(log.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
