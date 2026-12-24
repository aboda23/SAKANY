import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Apartment } from '../../types/database';
import { ListingForm } from '../../components/listings/ListingForm';
import { Skeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';

export const OwnerListingFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [existing, setExisting] = useState<Apartment | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !profile) {
      setLoading(false);
      return;
    }
    const load = async () => {
      setLoading(true);
      const { data, error: err } = await supabase
        .from('apartments')
        .select('*, images:apartment_images(*)')
        .eq('id', id)
        .eq('owner_id', profile.id)
        .maybeSingle();

      if (err) {
        setError('تعذّر تحميل بيانات الإعلان.');
      } else if (!data) {
        setError('الإعلان غير موجود أو لا تملك صلاحية تعديله.');
      } else {
        setExisting(data as Apartment);
      }
      setLoading(false);
    };
    load();
  }, [id, profile]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/owner/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-softgray-text hover:text-navy"
        >
          <ArrowRight className="h-4 w-4" />
          العودة إلى إعلاناتي
        </Link>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-navy">
          {existing ? `تعديل الإعلان (${existing.apartment_code})` : 'إضافة إعلان سكن جديد'}
        </h1>
      </div>

      {profile && (
        <ListingForm
          mode="owner"
          ownerId={profile.id}
          existingListing={existing}
          onSavedPath="/owner/listings"
        />
      )}
    </div>
  );
};
