import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { ListingFilters, PublicApartment } from '../types/database';
import { translateAuthOrDbError } from '../lib/formatters';

interface UsePublicListingsOptions {
  filters?: ListingFilters;
  featuredOnly?: boolean;
  limit?: number;
  page?: number;
  pageSize?: number;
}

export function usePublicListings(options: UsePublicListingsOptions = {}) {
  const { filters, featuredOnly = false, limit, page = 1, pageSize = 12 } = options;
  const [listings, setListings] = useState<PublicApartment[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Strictly query the privacy-safe `public_apartments` view
      // (returns ONLY published listings, ZERO owner phone/email/name).
      let query = supabase
        .from('public_apartments')
        .select('*', { count: 'exact' });

      if (featuredOnly) {
        query = query.eq('is_featured', true);
      }
      if (filters?.city) {
        query = query.eq('city', filters.city);
      }
      if (filters?.district) {
        query = query.eq('district', filters.district);
      }
      if (filters?.accommodation_type) {
        query = query.eq('accommodation_type', filters.accommodation_type);
      }
      if (filters?.rental_duration) {
        query = query.eq('rental_duration', filters.rental_duration);
      }
      if (filters?.gender_preference) {
        query = query.eq('gender_preference', filters.gender_preference);
      }
      if (filters?.min_price && Number(filters.min_price) > 0) {
        query = query.gte('rental_price', Number(filters.min_price));
      }
      if (filters?.max_price && Number(filters.max_price) > 0) {
        query = query.lte('rental_price', Number(filters.max_price));
      }
      if (filters?.search?.trim()) {
        const term = filters.search.trim().replace(/,/g, ' ');
        query = query.or(
          `title.ilike.%${term}%,city.ilike.%${term}%,district.ilike.%${term}%,apartment_code.ilike.%${term}%,approximate_location.ilike.%${term}%`
        );
      }

      switch (filters?.sort) {
        case 'price_asc':
          query = query.order('rental_price', { ascending: true });
          break;
        case 'price_desc':
          query = query.order('rental_price', { ascending: false });
          break;
        case 'featured':
          query = query
            .order('is_featured', { ascending: false })
            .order('published_at', { ascending: false });
          break;
        default:
          query = query.order('published_at', { ascending: false });
      }

      if (limit) {
        query = query.limit(limit);
      } else {
        const from = (page - 1) * pageSize;
        const to = from + pageSize - 1;
        query = query.range(from, to);
      }

      const { data, error: queryError, count } = await query;
      if (queryError) throw queryError;

      setListings((data as PublicApartment[]) ?? []);
      setTotalCount(count ?? 0);
    } catch (err) {
      setError(translateAuthOrDbError(err));
    } finally {
      setLoading(false);
    }
  }, [
    featuredOnly,
    filters?.accommodation_type,
    filters?.city,
    filters?.district,
    filters?.gender_preference,
    filters?.max_price,
    filters?.min_price,
    filters?.rental_duration,
    filters?.search,
    filters?.sort,
    limit,
    page,
    pageSize,
  ]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return { listings, totalCount, loading, error, refetch: fetchListings };
}

export function usePublicListingDetail(idOrCode: string | undefined) {
  const [listing, setListing] = useState<PublicApartment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!idOrCode) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idOrCode
      );
      const { data, error: queryError } = await supabase
        .from('public_apartments')
        .select('*')
        .eq(isUuid ? 'id' : 'apartment_code', idOrCode)
        .maybeSingle();

      if (queryError) throw queryError;
      setListing((data as PublicApartment) ?? null);
    } catch (err) {
      setError(translateAuthOrDbError(err));
    } finally {
      setLoading(false);
    }
  }, [idOrCode]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return { listing, loading, error, refetch: fetchDetail };
}
