import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { AdminLog } from '../../types/database';
import { ADMIN_ACTION_LABELS } from '../../lib/constants';
import { formatArabicDateTime } from '../../lib/formatters';
import { EmptyState } from '../../components/ui/EmptyState';

export const AdminLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('admin_logs')
      .select('*, actor:profiles!admin_logs_actor_id_fkey(full_name, user_code)')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        setLogs((data as unknown as AdminLog[]) || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">سجل النشاط الإداري</h1>
        <p className="mt-1 text-sm text-softgray-text">
          سجل تدقيق غير قابل للتعديل يوثق جميع قرارات الإدارة.
        </p>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ التحميل...
        </div>
      ) : logs.length === 0 ? (
        <EmptyState title="لا توجد سجلات نشاط بعد" />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-right text-sm">
            <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
              <tr>
                <th className="px-4 py-3">الإجراء</th>
                <th className="px-4 py-3">الكود المرتبط</th>
                <th className="px-4 py-3">المنفّذ</th>
                <th className="px-4 py-3">التفاصيل</th>
                <th className="px-4 py-3">الوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-softgray-border">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-offwhite/50">
                  <td className="px-4 py-3 font-medium text-navy">
                    {ADMIN_ACTION_LABELS[log.action] || log.action}
                  </td>
                  <td className="px-4 py-3 font-latin text-xs font-semibold text-primary">
                    {log.entity_code || '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-softgray-text">
                    {log.actor?.full_name || 'النظام'}
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate font-latin text-[11px] text-softgray-text">
                    {Object.keys(log.details || {}).length > 0
                      ? JSON.stringify(log.details)
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-softgray-text">
                    {formatArabicDateTime(log.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
