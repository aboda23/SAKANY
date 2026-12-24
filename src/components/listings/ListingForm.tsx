import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, Check, Plus, Save, Send, Trash2, Users } from 'lucide-react';
import {
  ACCOMMODATION_TYPE_LABELS,
  AMENITIES_OPTIONS,
  CITY_LIST,
  EGYPT_CITIES,
  GENDER_PREFERENCE_LABELS,
  PRICING_UNIT_LABELS,
  RENTAL_DURATION_LABELS,
} from '../../lib/constants';
import { listingSchema } from '../../lib/validators';
import { supabase } from '../../lib/supabase';
import { translateAuthOrDbError } from '../../lib/formatters';
import { useToast } from '../../contexts/ToastContext';
import type { Apartment, ListingStatus, Profile } from '../../types/database';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { ImageUploader, type LocalImageItem } from './ImageUploader';

interface RoomDraft {
  id?: string;
  room_label: string;
  room_type: string;
  capacity: number;
  current_occupants: number;
  beds_count: number;
}

interface ListingFormProps {
  mode: 'owner' | 'admin';
  ownerId: string;
  existingListing?: Apartment | null;
  ownersList?: Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone'>[];
  onSavedPath: string;
}

export const ListingForm: React.FC<ListingFormProps> = ({
  mode,
  ownerId,
  existingListing,
  ownersList = [],
  onSavedPath,
}) => {
  const navigate = useNavigate();
  const toast = useToast();

  const [selectedOwnerId, setSelectedOwnerId] = useState(
    existingListing?.owner_id || ownerId
  );
  const [title, setTitle] = useState(existingListing?.title || '');
  const [city, setCity] = useState(existingListing?.city || '');
  const [district, setDistrict] = useState(existingListing?.district || '');
  const [approximateLocation, setApproximateLocation] = useState(
    existingListing?.approximate_location || ''
  );
  const [description, setDescription] = useState(existingListing?.description || '');
  const [accommodationType, setAccommodationType] = useState(
    existingListing?.accommodation_type || 'full_apartment'
  );
  const [genderPreference, setGenderPreference] = useState(
    existingListing?.gender_preference || 'male'
  );
  const [roomsCount, setRoomsCount] = useState(String(existingListing?.rooms_count ?? 3));
  const [totalCapacity, setTotalCapacity] = useState(String(existingListing?.total_capacity ?? 4));
  const [currentOccupants, setCurrentOccupants] = useState(
    String(existingListing?.current_occupants ?? 0)
  );
  const [bedsCount, setBedsCount] = useState(String(existingListing?.beds_count ?? 4));
  const [rentalPrice, setRentalPrice] = useState(
    existingListing?.rental_price ? String(existingListing.rental_price) : ''
  );
  const [rentalDuration, setRentalDuration] = useState(
    existingListing?.rental_duration || 'monthly'
  );
  const [pricingUnit, setPricingUnit] = useState(
    existingListing?.pricing_unit || 'bed'
  );
  const [amenities, setAmenities] = useState<string[]>(existingListing?.amenities || []);
  const [isFeatured, setIsFeatured] = useState<boolean>(existingListing?.is_featured || false);
  const [adminNotes, setAdminNotes] = useState(existingListing?.admin_notes || '');

  const [images, setImages] = useState<LocalImageItem[]>(() =>
    (existingListing?.images || []).map((img) => ({
      id: img.id,
      public_url: img.public_url,
      storage_path: img.storage_path,
      is_primary: img.is_primary,
      isExisting: true,
    }))
  );
  const [removedImages, setRemovedImages] = useState<LocalImageItem[]>([]);

  const [roomsDraft, setRoomsDraft] = useState<RoomDraft[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);

  useEffect(() => {
    if (!existingListing?.id) return;
    const loadRooms = async () => {
      const { data } = await supabase
        .from('rooms')
        .select('id, room_label, room_type, capacity, current_occupants')
        .eq('apartment_id', existingListing.id)
        .order('created_at', { ascending: true });
      if (data && data.length > 0) {
        setRoomsDraft(
          data.map((r) => ({
            id: r.id,
            room_label: r.room_label,
            room_type: r.room_type,
            capacity: r.capacity,
            current_occupants: r.current_occupants,
            beds_count: r.capacity,
          }))
        );
      }
    };
    loadRooms();
  }, [existingListing?.id]);

  const districts = city ? EGYPT_CITIES[city] || [] : [];
  const capNum = Math.max(0, Number(totalCapacity) || 0);
  const occNum = Math.max(0, Number(currentOccupants) || 0);
  const availablePreview = Math.max(0, capNum - occNum);

  const toggleAmenity = (id: string) => {
    setAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addRoomDraft = () => {
    setRoomsDraft((prev) => [
      ...prev,
      {
        room_label: `غرفة ${prev.length + 1}`,
        room_type: 'shared',
        capacity: 2,
        current_occupants: 0,
        beds_count: 2,
      },
    ]);
  };

  const handleSave = async (targetStatus: ListingStatus) => {
    setErrors({});

    const parsed = listingSchema.safeParse({
      title,
      city,
      district,
      approximate_location: approximateLocation,
      description,
      accommodation_type: accommodationType,
      gender_preference: genderPreference,
      rooms_count: roomsCount,
      total_capacity: totalCapacity,
      current_occupants: currentOccupants,
      beds_count: bedsCount,
      rental_price: rentalPrice,
      rental_duration: rentalDuration,
      pricing_unit: pricingUnit,
      amenities,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || '');
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      toast.error('يرجى مراجعة البيانات المدخلة', 'تأكد من استكمال الحقول المطلوبة بشكل صحيح.');
      return;
    }

    if (mode === 'admin' && !selectedOwnerId) {
      toast.error('يرجى اختيار المالك المرتبط بالإعلان');
      return;
    }

    setSubmitting(targetStatus);
    try {
      const payload: Record<string, unknown> = {
        ...parsed.data,
        status: targetStatus,
      };

      if (mode === 'admin') {
        payload.owner_id = selectedOwnerId;
        payload.is_featured = isFeatured;
        payload.admin_notes = adminNotes.trim() || null;
      } else if (!existingListing) {
        payload.owner_id = ownerId;
      }

      let apartmentId = existingListing?.id;
      let apartmentCode = existingListing?.apartment_code;

      if (existingListing?.id) {
        const { data, error } = await supabase
          .from('apartments')
          .update(payload)
          .eq('id', existingListing.id)
          .select('id, apartment_code')
          .single();
        if (error) throw error;
        apartmentId = data.id;
        apartmentCode = data.apartment_code;
      } else {
        const { data, error } = await supabase
          .from('apartments')
          .insert(payload)
          .select('id, apartment_code')
          .single();
        if (error) throw error;
        apartmentId = data.id;
        apartmentCode = data.apartment_code;
      }

      if (!apartmentId) throw new Error('تعذّر تحديد رقم الإعلان.');

      // Remove deleted existing images
      for (const removed of removedImages) {
        if (removed.id && removed.isExisting) {
          await supabase.from('apartment_images').delete().eq('id', removed.id);
        }
        if (removed.storage_path) {
          await supabase.storage.from('apartment-images').remove([removed.storage_path]);
        }
      }

      // Upload new images & update primary flag on existing ones
      const storageOwnerFolder = mode === 'admin' ? selectedOwnerId : ownerId;
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (img.isExisting) {
          await supabase
            .from('apartment_images')
            .update({ is_primary: img.is_primary, sort_order: i })
            .eq('id', img.id);
        } else if (img.file) {
          const ext = img.file.name.split('.').pop()?.toLowerCase() || 'jpg';
          const path = `${storageOwnerFolder}/${apartmentId}/${Date.now()}-${i}.${ext}`;
          const { error: uploadErr } = await supabase.storage
            .from('apartment-images')
            .upload(path, img.file, { cacheControl: '3600', upsert: false });
          if (uploadErr) throw uploadErr;

          const { data: pubData } = supabase.storage
            .from('apartment-images')
            .getPublicUrl(path);

          const { error: metaErr } = await supabase.from('apartment_images').insert({
            apartment_id: apartmentId,
            storage_path: path,
            public_url: pubData.publicUrl,
            alt_text: parsed.data.title,
            sort_order: i,
            is_primary: img.is_primary,
          });
          if (metaErr) throw metaErr;
        }
      }

      // Sync optional rooms breakdown if provided
      if (roomsDraft.length > 0 && !existingListing?.id) {
        for (const r of roomsDraft) {
          const { data: insertedRoom } = await supabase
            .from('rooms')
            .insert({
              apartment_id: apartmentId,
              room_label: r.room_label,
              room_type: r.room_type,
              capacity: r.capacity,
              current_occupants: Math.min(r.current_occupants, r.capacity),
              is_available: r.current_occupants < r.capacity,
            })
            .select('id')
            .single();

          if (insertedRoom?.id && r.beds_count > 0) {
            const bedsPayload = Array.from({ length: r.beds_count }).map((_, bIdx) => ({
              room_id: insertedRoom.id,
              apartment_id: apartmentId,
              bed_label: `سرير ${bIdx + 1}`,
              is_occupied: bIdx < r.current_occupants,
            }));
            await supabase.from('beds').insert(bedsPayload);
          }
        }
      }

      // Audit log if admin
      if (mode === 'admin') {
        await supabase.rpc('log_admin_action', {
          p_action: existingListing ? 'listing_updated' : 'listing_created_by_admin',
          p_entity_type: 'apartment',
          p_entity_id: apartmentId,
          p_entity_code: apartmentCode,
          p_details: { status: targetStatus, title: parsed.data.title },
        });
      }

      const msg =
        targetStatus === 'pending_review'
          ? 'تم إرسال الإعلان للمراجعة بنجاح'
          : targetStatus === 'published'
            ? 'تم نشر الإعلان بنجاح'
            : 'تم حفظ الإعلان كمسودة';

      toast.success(msg, apartmentCode ? `رقم الإعلان: ${apartmentCode}` : undefined);
      navigate(onSavedPath);
    } catch (err) {
      toast.error('تعذّر حفظ الإعلان', translateAuthOrDbError(err));
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin feedback banner when editing a listing with requested edits / rejection */}
      {existingListing?.review_feedback_type === 'edits_requested' &&
        existingListing.requested_edits && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <p className="font-display text-sm font-bold text-amber-900">
              مطلوب تعديلات قبل النشر
            </p>
            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              {existingListing.requested_edits}
            </p>
          </div>
        )}

      {existingListing?.review_feedback_type === 'rejected' &&
        existingListing.rejection_reason && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="font-display text-sm font-bold text-red-900">سبب الرفض السابق</p>
            <p className="mt-1 text-sm leading-relaxed text-red-800">
              {existingListing.rejection_reason}
            </p>
          </div>
        )}

      {/* Owner selector for Super Admin */}
      {mode === 'admin' && (
        <section className="card-surface p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-navy">بيانات الإدارة والملكية</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Select
              label="مالك الوحدة"
              value={selectedOwnerId}
              onChange={(e) => setSelectedOwnerId(e.target.value)}
              required
            >
              <option value="">اختر المالك...</option>
              {ownersList.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.full_name} ({o.user_code})
                </option>
              ))}
            </Select>

            <div className="flex items-end pb-1">
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg border border-softgray-border bg-offwhite px-4 py-2.5 text-sm font-medium text-navy">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-softgray-border text-primary focus:ring-primary"
                />
                تمييز الإعلان في قسم «سكن مميز»
              </label>
            </div>
          </div>
          <div className="mt-4">
            <Textarea
              label="ملاحظات داخلية للإدارة (لا تظهر للمستخدمين)"
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="أي ملاحظات داخلية بخصوص الوحدة أو التواصل مع المالك..."
            />
          </div>
        </section>
      )}

      {/* Basic Details */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-navy">البيانات الأساسية والموقع</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="عنوان الإعلان"
              placeholder="مثال: غرفة فردية هادئة ومفروشة بالقرب من جامعة القاهرة"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              required
            />
          </div>

          <Select
            label="المدينة"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setDistrict('');
            }}
            error={errors.city}
            required
          >
            <option value="">اختر المدينة</option>
            {CITY_LIST.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Select
            label="المنطقة"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            disabled={!city}
            error={errors.district}
            required
          >
            <option value="">{city ? 'اختر المنطقة' : 'اختر المدينة أولًا'}</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <div className="sm:col-span-2">
            <Input
              label="الموقع التقريبي"
              placeholder="مثال: شارع التحرير، على بُعد 7 دقائق سيرًا من محطة المترو"
              hint="لا تكتب رقم العمارة أو الشقة تفصيليًا؛ يظهر الموقع التقريبي فقط حفاظًا على الخصوصية."
              value={approximateLocation}
              onChange={(e) => setApproximateLocation(e.target.value)}
              error={errors.approximate_location}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <Textarea
              label="وصف الوحدة"
              rows={4}
              placeholder="وضّح حالة الشقة، الدور، القرب من الكليات والمواصلات، شروط السكن والهدوء..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              required
            />
          </div>
        </div>
      </section>

      {/* Type, Capacity & Pricing */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-navy">
          النوع والسعة والتسعير
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label="نوع السكن"
            value={accommodationType}
            onChange={(e) =>
              setAccommodationType(e.target.value as Apartment['accommodation_type'])
            }
            error={errors.accommodation_type}
            required
          >
            {Object.entries(ACCOMMODATION_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>

          <Select
            label="مخصّص لـ"
            value={genderPreference}
            onChange={(e) =>
              setGenderPreference(e.target.value as Apartment['gender_preference'])
            }
            error={errors.gender_preference}
            required
          >
            {Object.entries(GENDER_PREFERENCE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>

          <Input
            label="عدد الغرف"
            type="number"
            min={1}
            value={roomsCount}
            onChange={(e) => setRoomsCount(e.target.value)}
            error={errors.rooms_count}
            required
          />

          <Input
            label="السعة الإجمالية (أفراد)"
            type="number"
            min={1}
            value={totalCapacity}
            onChange={(e) => setTotalCapacity(e.target.value)}
            error={errors.total_capacity}
            required
          />

          <Input
            label="الساكنون حاليًا"
            type="number"
            min={0}
            value={currentOccupants}
            onChange={(e) => setCurrentOccupants(e.target.value)}
            error={errors.current_occupants}
            required
          />

          <Input
            label="عدد الأسرّة"
            type="number"
            min={1}
            value={bedsCount}
            onChange={(e) => setBedsCount(e.target.value)}
            error={errors.beds_count}
            required
          />
        </div>

        {/* Live Capacity Distinction Strip */}
        <div className="mt-4 grid gap-3 rounded-lg border border-softgray-border bg-offwhite p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-primary shadow-subtle">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-softgray-text">السعة الإجمالية</p>
              <p className="font-display text-base font-bold text-navy latin-num">{capNum}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-softgray-text shadow-subtle">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-softgray-text">الساكنون حاليًا</p>
              <p className="font-display text-base font-bold text-navy latin-num">{occNum}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <BedDouble className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-softgray-text">الأماكن المتاحة تلقائيًا</p>
              <p
                className={`font-display text-base font-bold latin-num ${
                  availablePreview > 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {availablePreview}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Input
            label="السعر (بالجنيه المصري)"
            type="number"
            min={1}
            step={50}
            placeholder="مثال: 2500"
            value={rentalPrice}
            onChange={(e) => setRentalPrice(e.target.value)}
            error={errors.rental_price}
            required
          />

          <Select
            label="مدة الإيجار"
            value={rentalDuration}
            onChange={(e) =>
              setRentalDuration(e.target.value as Apartment['rental_duration'])
            }
            error={errors.rental_duration}
            required
          >
            {Object.entries(RENTAL_DURATION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>

          <Select
            label="وحدة التسعير"
            value={pricingUnit}
            onChange={(e) =>
              setPricingUnit(e.target.value as Apartment['pricing_unit'])
            }
            error={errors.pricing_unit}
            required
          >
            {Object.entries(PRICING_UNIT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>
      </section>

      {/* Optional Room Breakdown on Create */}
      {!existingListing && (
        <section className="card-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-navy">
                تفصيل الغرف والأسرّة (اختياري)
              </h2>
              <p className="mt-0.5 text-xs text-softgray-text">
                أضف تفاصيل كل غرفة لتوضيح السعة والأسرّة المتاحة بدقة للطلاب.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={addRoomDraft}
            >
              إضافة غرفة
            </Button>
          </div>

          {roomsDraft.length > 0 && (
            <div className="mt-4 space-y-3">
              {roomsDraft.map((room, idx) => (
                <div
                  key={idx}
                  className="grid items-end gap-3 rounded-lg border border-softgray-border bg-offwhite p-3.5 sm:grid-cols-5"
                >
                  <Input
                    label="اسم الغرفة"
                    value={room.room_label}
                    onChange={(e) => {
                      const next = [...roomsDraft];
                      next[idx] = { ...room, room_label: e.target.value };
                      setRoomsDraft(next);
                    }}
                  />
                  <Select
                    label="النوع"
                    value={room.room_type}
                    onChange={(e) => {
                      const next = [...roomsDraft];
                      next[idx] = { ...room, room_type: e.target.value };
                      setRoomsDraft(next);
                    }}
                  >
                    <option value="private">فردية</option>
                    <option value="shared">مشتركة</option>
                  </Select>
                  <Input
                    label="السعة"
                    type="number"
                    min={1}
                    value={room.capacity}
                    onChange={(e) => {
                      const cap = Math.max(1, Number(e.target.value) || 1);
                      const next = [...roomsDraft];
                      next[idx] = { ...room, capacity: cap, beds_count: cap };
                      setRoomsDraft(next);
                    }}
                  />
                  <Input
                    label="الساكنون"
                    type="number"
                    min={0}
                    max={room.capacity}
                    value={room.current_occupants}
                    onChange={(e) => {
                      const occ = Math.max(0, Math.min(room.capacity, Number(e.target.value) || 0));
                      const next = [...roomsDraft];
                      next[idx] = { ...room, current_occupants: occ };
                      setRoomsDraft(next);
                    }}
                  />
                  <Button
                    variant="ghost"
                    className="text-red-700 hover:bg-red-50"
                    leftIcon={<Trash2 className="h-4 w-4" />}
                    onClick={() => setRoomsDraft((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    حذف
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Amenities */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-navy">المرافق والتجهيزات</h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {AMENITIES_OPTIONS.map((item) => {
            const active = amenities.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleAmenity(item.id)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-right text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'border-primary bg-primary-soft text-navy font-semibold'
                    : 'border-softgray-border bg-white text-softgray-text hover:border-primary/40'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    active ? 'border-primary bg-primary text-white' : 'border-softgray-muted/50'
                  }`}
                >
                  {active && <Check className="h-3 w-3" />}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Images */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-navy">صور الوحدة</h2>
        <p className="mt-1 text-xs text-softgray-text">
          الصور الواضحة بالإضاءة الطبيعية تساعد فريق المراجعة والطلاب في اتخاذ القرار.
        </p>
        <div className="mt-4">
          <ImageUploader
            images={images}
            onChange={setImages}
            onRemoveExisting={(img) => setRemovedImages((prev) => [...prev, img])}
          />
        </div>
      </section>

      {/* Actions */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-softgray-border bg-white/95 p-4 shadow-elevated backdrop-blur-md">
        <p className="text-xs text-softgray-text">
          {mode === 'owner'
            ? 'عند الإرسال يظهر الإعلان للإدارة فقط بحالة «قيد المراجعة» ولا يُنشر قبل الموافقة.'
            : 'يمكنك نشر الإعلان مباشرةً أو حفظه كمسودة للمراجعة اللاحقة.'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => navigate(onSavedPath)}
            disabled={Boolean(submitting)}
          >
            إلغاء
          </Button>
          <Button
            variant="outline"
            loading={submitting === 'draft'}
            disabled={Boolean(submitting)}
            leftIcon={<Save className="h-4 w-4" />}
            onClick={() => handleSave('draft')}
          >
            حفظ كمسودة
          </Button>

          {mode === 'admin' ? (
            <Button
              variant="navy"
              loading={submitting === 'published'}
              disabled={Boolean(submitting)}
              leftIcon={<Send className="h-4 w-4" />}
              onClick={() => handleSave('published')}
            >
              حفظ ونشر مباشرةً
            </Button>
          ) : (
            <Button
              variant="navy"
              loading={submitting === 'pending_review'}
              disabled={Boolean(submitting)}
              leftIcon={<Send className="h-4 w-4" />}
              onClick={() => handleSave('pending_review')}
            >
              إرسال للمراجعة والنشر
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
