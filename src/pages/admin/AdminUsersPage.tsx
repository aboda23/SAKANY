import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { AccountStatus, Profile, UserRole } from '../../types/database';
import { ACCOUNT_STATUS_META, GENDER_LABELS, ROLE_LABELS } from '../../lib/constants';
import { formatArabicDate } from '../../lib/formatters';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (roleFilter !== 'all') query = query.eq('role', roleFilter);
      if (statusFilter !== 'all') query = query.eq('account_status', statusFilter);
      const { data } = await query;
      setUsers((data as Profile[]) || []);
      setLoading(false);
    };
    load();
  }, [roleFilter, statusFilter]);

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      u.full_name.toLowerCase().includes(term) ||
      u.phone.toLowerCase().includes(term) ||
      u.user_code.toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">إدارة المستخدمين</h1>
        <p className="mt-1 text-sm text-softgray-text">
          عرض وإدارة جميع حسابات الطلاب والملاك والوسطاء.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="w-full sm:w-72">
          <Input
            placeholder="بحث بالاسم، الموبايل، الكود، البريد..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            startIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="w-44">
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
          >
            <option value="all">جميع الأدوار</option>
            <option value="student">الطلاب</option>
            <option value="owner">الملاك والوسطاء</option>
            <option value="super_admin">الإدارة العليا</option>
          </Select>
        </div>
        <div className="w-44">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
          >
            <option value="all">جميع الحالات</option>
            <option value="active">نشط</option>
            <option value="suspended">موقوف مؤقتًا</option>
            <option value="deactivated">معطّل</option>
          </Select>
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[820px] text-right text-sm">
          <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
            <tr>
              <th className="px-4 py-3">الكود</th>
              <th className="px-4 py-3">الاسم</th>
              <th className="px-4 py-3">الدور</th>
              <th className="px-4 py-3">الموبايل</th>
              <th className="px-4 py-3">النوع</th>
              <th className="px-4 py-3">تاريخ الإنشاء</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-softgray-border">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-softgray-text">
                  جارٍ التحميل...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-softgray-text">
                  لا يوجد مستخدمون مطابقون للبحث.
                </td>
              </tr>
            ) : (
              filtered.map((u) => {
                const statusMeta = ACCOUNT_STATUS_META[u.account_status];
                return (
                  <tr key={u.id} className="hover:bg-offwhite/50">
                    <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                      {u.user_code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-navy">{u.full_name}</p>
                      <p className="font-latin text-[11px] text-softgray-text">{u.email || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={u.role === 'super_admin' ? 'gold' : u.role === 'owner' ? 'info' : 'neutral'}>
                        {ROLE_LABELS[u.role]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-latin text-xs font-medium text-navy">
                      {u.phone}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-softgray-text">
                      {GENDER_LABELS[u.gender]}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-softgray-text">
                      {formatArabicDate(u.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-left">
                      <Link
                        to={`/admin/users/${u.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        الملف
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
