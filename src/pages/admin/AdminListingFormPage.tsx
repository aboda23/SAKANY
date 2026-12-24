import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Apartment, Profile } from '../../types/database';
import { ListingForm } from '../../components/listings/ListingForm';
import { Skeleton } from '../../components/ui/Skeleton';

export const AdminListingFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [existing, setExisting] = useState<Apartment | null>(null);
  const [owners, setOwners] = useState<Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone'>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [{ data: ownerData }, aptRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, user_code, full_name, phone')
          .in('role', ['owner', 'super_admin'])
          .order('full_name'),
        id
          ? supabase.from('apartments').select('*, images:apartment_images(*)').eq('id', id).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      setOwners((ownerData as Pick<Profile, 'id' | 'user_code' | 'full_name' | 'phone'>[]) || []);
      if (aptRes.data) setExisting(aptRes.data as Apartment);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-softgray-text hover:text-navy"
        >
          <ArrowRight className="h-4 w-4" />
          العودة لإدارة الإعلانات
        </Link>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-navy">
          {existing ? `تعديل الإعلان (${existing.apartment_code})` : 'إضافة إعلان من الإدارة'}
        </h1>
      </div>

      {profile && (
        <ListingForm
          mode="admin"
          ownerId={existing?.owner_id || profile.id}
          existingListing={existing}
          ownersList={owners}
          onSavedPath="/admin/listings"
        />
      )}
    </div>
  );
};
