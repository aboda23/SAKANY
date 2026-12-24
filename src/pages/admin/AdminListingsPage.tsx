import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, PauseCircle, PlayCircle, Plus, Search, Star, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import type { Apartment, ListingStatus } from '../../types/database';
import { LISTING_STATUS_META } from '../../lib/constants';
import { formatEGP, translateAuthOrDbError } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';

export const AdminListingsPage: React.FC = () => {
  const toast = useToast();
  const [listings, setListings] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ListingStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Apartment | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('apartments')
        .select('*, owner:profiles!apartments_owner_id_fkey(id, user_code, full_name, phone)')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setListings((data as unknown as Apartment[]) || []);
    } catch (err) {
      toast.error('تعذّر تحميل الإعلانات', translateAuthOrDbError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = listings.filter((a) => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      a.title.toLowerCase().includes(term) ||
      a.apartment_code.toLowerCase().includes(term) ||
      a.city.toLowerCase().includes(term) ||
      a.district.toLowerCase().includes(term) ||
      a.owner?.full_name?.toLowerCase().includes(term)
    );
  });

  const toggleFeatured = async (apt: Apartment) => {
    setBusyId(apt.id);
    try {
      const { error } = await supabase
        .from('apartments')
        .update({ is_featured: !apt.is_featured })
        .eq('id', apt.id);
      if (error) throw error;
      await supabase.rpc('log_admin_action', {
        p_action: 'listing_featured_toggled',
        p_entity_type: 'apartment',
        p_entity_id: apt.id,
        p_entity_code: apt.apartment_code,
        p_details: { is_featured: !apt.is_featured },
      });
      toast.success(!apt.is_featured ? 'تم تمييز الإعلان' : 'تم إلغاء تمييز الإعلان');
      load();
    } catch (err) {
      toast.error('تعذّر التحديث', translateAuthOrDbError(err));
    } finally {
      setBusyId(null);
    }
  };

  const changeStatus = async (apt: Apartment, nextStatus: ListingStatus) => {
    setBusyId(apt.id);
    try {
      const { error } = await supabase
        .from('apartments')
        .update({ status: nextStatus })
        .eq('id', apt.id);
      if (error) throw error;
      await supabase.rpc('log_admin_action', {
        p_action: nextStatus === 'published' ? 'listing_approved' : 'listing_updated',
        p_entity_type: 'apartment',
        p_entity_id: apt.id,
        p_entity_code: apt.apartment_code,
        p_details: { status: nextStatus },
      });
      toast.success('تم تحديث حالة الإعلان');
      load();
    } catch (err) {
      toast.error('تعذّر التحديث', translateAuthOrDbError(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const { error } = await supabase.from('apartments').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await supabase.rpc('log_admin_action', {
        p_action: 'listing_deleted',
        p_entity_type: 'apartment',
        p_entity_id: deleteTarget.id,
        p_entity_code: deleteTarget.apartment_code,
      });
      toast.success('تم حذف الإعلان');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error('تعذّر الحذف (قد يكون مرتبطًا بحجوزات أو طلبات)', translateAuthOrDbError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">إدارة جميع الإعلانات</h1>
          <p className="mt-1 text-sm text-softgray-text">
            تحكم كامل في الإعلانات، التمييز، الإيقاف، التعديل، والإضافة المباشرة.
          </p>
        </div>
        <Link to="/admin/listings/new">
          <Button variant="navy" leftIcon={<Plus className="h-4 w-4" />}>
            إضافة إعلان جديد
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="w-full sm:w-72">
          <Input
            placeholder="بحث بالعنوان، الكود، المدينة، المالك..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            startIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ListingStatus | 'all')}
          >
            <option value="all">جميع الحالات</option>
            {Object.entries(LISTING_STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[900px] text-right text-sm">
          <thead className="border-b border-softgray-border bg-offwhite text-xs font-semibold text-softgray-text">
            <tr>
              <th className="px-4 py-3">الكود</th>
              <th className="px-4 py-3">الوحدة</th>
              <th className="px-4 py-3">المالك</th>
              <th className="px-4 py-3">السعر</th>
              <th className="px-4 py-3">المتاح</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-softgray-border">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-softgray-text">
                  جارٍ التحميل...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-softgray-text">
                  لا توجد إعلانات مطابقة.
                </td>
              </tr>
            ) : (
              filtered.map((apt) => {
                const meta = LISTING_STATUS_META[apt.status];
                return (
                  <tr key={apt.id} className="hover:bg-offwhite/50">
                    <td className="px-4 py-3.5 font-latin font-semibold text-navy">
                      {apt.apartment_code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[240px] truncate font-medium text-navy">{apt.title}</p>
                      <p className="text-xs text-softgray-text">
                        {apt.city} — {apt.district}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-navy">{apt.owner?.full_name || '—'}</p>
                      <p className="font-latin text-softgray-text">{apt.owner?.user_code}</p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-navy latin-num">
                      {formatEGP(apt.rental_price)}
                    </td>
                    <td className="px-4 py-3.5 text-xs latin-num">
                      <span className="font-bold text-navy">{apt.available_places}</span> /{' '}
                      {apt.total_capacity}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {apt.is_featured && <Badge tone="gold">مميز</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(apt)}
                          disabled={busyId === apt.id}
                          className={`rounded-md p-1.5 transition hover:bg-softgray ${
                            apt.is_featured ? 'text-gold-hover' : 'text-softgray-muted'
                          }`}
                          title={apt.is_featured ? 'إزالة التمييز' : 'تمييز الإعلان'}
                        >
                          <Star className={`h-4 w-4 ${apt.is_featured ? 'fill-gold' : ''}`} />
                        </button>
                        <Link
                          to={`/admin/listings/${apt.id}/edit`}
                          className="rounded-md p-1.5 text-primary transition hover:bg-primary-soft"
                          title="تعديل"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        {apt.status === 'published' ? (
                          <button
                            type="button"
                            onClick={() => changeStatus(apt, 'paused')}
                            disabled={busyId === apt.id}
                            className="rounded-md p-1.5 text-amber-700 transition hover:bg-amber-50"
                            title="إيقاف مؤقت"
                          >
                            <PauseCircle className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => changeStatus(apt, 'published')}
                            disabled={busyId === apt.id}
                            className="rounded-md p-1.5 text-emerald-700 transition hover:bg-emerald-50"
                            title="نشر"
                          >
                            <PlayCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(apt)}
                          className="rounded-md p-1.5 text-red-700 transition hover:bg-red-50"
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="تأكيد حذف الإعلان"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              إلغاء
            </Button>
            <Button variant="danger" loading={Boolean(busyId)} onClick={confirmDelete}>
              حذف نهائي
            </Button>
          </>
        }
      >
        <p className="text-sm text-softgray-text">
          هل تريد حذف الإعلان <strong className="text-navy">{deleteTarget?.apartment_code}</strong> (
          {deleteTarget?.title})؟
        </p>
      </Modal>
    </div>
  );
};
