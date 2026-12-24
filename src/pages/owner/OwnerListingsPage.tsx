import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Edit3, PauseCircle, PlayCircle, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import type { Apartment } from '../../types/database';
import { ACCOMMODATION_TYPE_LABELS, LISTING_STATUS_META } from '../../lib/constants';
import { formatEGP, translateAuthOrDbError } from '../../lib/formatters';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';

export const OwnerListingsPage: React.FC = () => {
  const { profile } = useAuth();
  const toast = useToast();
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Apartment | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('apartments')
        .select('*, images:apartment_images(id, public_url, is_primary, sort_order)')
        .eq('owner_id', profile.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setApartments((data as Apartment[]) || []);
    } catch (err) {
      toast.error('تعذّر تحميل الإعلانات', translateAuthOrDbError(err));
    } finally {
      setLoading(false);
    }
  }, [profile, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePause = async (apt: Apartment) => {
    const nextStatus = apt.status === 'published' ? 'paused' : 'published';
    setBusyId(apt.id);
    try {
      const { error } = await supabase
        .from('apartments')
        .update({ status: nextStatus })
        .eq('id', apt.id);
      if (error) throw error;
      toast.success(nextStatus === 'paused' ? 'تم إيقاف الإعلان مؤقتًا' : 'تم إعادة نشر الإعلان');
      load();
    } catch (err) {
      toast.error('تعذّر تغيير الحالة', translateAuthOrDbError(err));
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
      toast.success('تم حذف المسودة بنجاح');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error('تعذّر حذف الإعلان', translateAuthOrDbError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">إعلاناتي</h1>
          <p className="mt-1 text-sm text-softgray-text">
            تابع حالة المراجعة، الأسباب إن وُجدت، وعدّل بيانات وحداتك.
          </p>
        </div>
        <Link to="/owner/listings/new">
          <Button variant="navy" leftIcon={<Plus className="h-4 w-4" />}>
            إضافة إعلان جديد
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-softgray-text">
          جارٍ تحميل الإعلانات...
        </div>
      ) : apartments.length === 0 ? (
        <EmptyState
          title="لا توجد إعلانات مسجلة باسمك"
          description="ابدأ بإضافة أول وحدة سكنية ليقوم فريق سَكَني بمراجعتها ونشرها."
          action={
            <Link to="/owner/listings/new">
              <Button variant="navy" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                إضافة إعلان
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {apartments.map((apt) => {
            const meta = LISTING_STATUS_META[apt.status];
            const canTogglePause =
              apt.status === 'published' ||
              (apt.status === 'paused' &&
                Boolean(apt.reviewed_at) &&
                apt.review_feedback_type === 'none');
            const canDelete = apt.status === 'draft' || apt.status === 'rejected';
            const thumb = apt.images?.find((i) => i.is_primary)?.public_url || apt.images?.[0]?.public_url;

            return (
              <div key={apt.id} className="card-surface overflow-hidden p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="h-28 w-full shrink-0 overflow-hidden rounded-lg bg-softgray sm:w-44">
                    {thumb ? (
                      <img src={thumb} alt={apt.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-softgray-muted">
                        لا توجد صور
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="navy" className="font-latin text-[11px]">
                          {apt.apartment_code}
                        </Badge>
                        <Badge
                          tone={
                            apt.review_feedback_type === 'edits_requested' ? 'warning' : meta.tone
                          }
                        >
                          {apt.review_feedback_type === 'edits_requested'
                            ? 'مطلوب تعديلات'
                            : meta.label}
                        </Badge>
                        <span className="text-xs text-softgray-text">
                          {ACCOMMODATION_TYPE_LABELS[apt.accommodation_type]}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-base font-bold text-navy">
                        {apt.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-softgray-text">
                        {apt.city} — {apt.district} · السعر:{' '}
                        <span className="font-semibold text-navy latin-num">
                          {formatEGP(apt.rental_price)}
                        </span>{' '}
                        · المتاح: {apt.available_places} من {apt.total_capacity}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/owner/listings/${apt.id}/edit`}>
                        <Button variant="outline" size="sm" leftIcon={<Edit3 className="h-3.5 w-3.5" />}>
                          تعديل الإعلان
                        </Button>
                      </Link>
                      {canTogglePause && (
                        <Button
                          variant="outline"
                          size="sm"
                          loading={busyId === apt.id}
                          leftIcon={
                            apt.status === 'published' ? (
                              <PauseCircle className="h-3.5 w-3.5" />
                            ) : (
                              <PlayCircle className="h-3.5 w-3.5" />
                            )
                          }
                          onClick={() => togglePause(apt)}
                        >
                          {apt.status === 'published' ? 'إيقاف مؤقت' : 'إعادة النشر'}
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-700 hover:bg-red-50"
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                          onClick={() => setDeleteTarget(apt)}
                        >
                          حذف
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {apt.review_feedback_type === 'edits_requested' && apt.requested_edits && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div>
                      <span className="font-bold">تعديلات مطلوبة من الإدارة: </span>
                      {apt.requested_edits}
                    </div>
                  </div>
                )}

                {apt.review_feedback_type === 'rejected' && apt.rejection_reason && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                    <div>
                      <span className="font-bold">سبب الرفض: </span>
                      {apt.rejection_reason}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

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
        <p className="text-sm leading-relaxed text-softgray-text">
          هل أنت متأكد من حذف الإعلان{' '}
          <strong className="text-navy">{deleteTarget?.title}</strong>؟ لا يمكن التراجع عن هذا
          الإجراء.
        </p>
      </Modal>
    </div>
  );
};
