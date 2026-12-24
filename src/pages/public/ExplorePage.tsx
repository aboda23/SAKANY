import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  ACCOMMODATION_TYPE_LABELS,
  CITY_LIST,
  EGYPT_CITIES,
  GENDER_PREFERENCE_LABELS,
  RENTAL_DURATION_LABELS,
} from '../../lib/constants';
import type { AccommodationType, GenderPreference, ListingFilters, RentalDuration } from '../../types/database';
import { usePublicListings } from '../../hooks/useListings';
import { useDebounce } from '../../hooks/useDebounce';
import { ListingGrid } from '../../components/listings/ListingGrid';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';

const PAGE_SIZE = 12;

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [type, setType] = useState<AccommodationType | ''>(
    (searchParams.get('type') as AccommodationType) || ''
  );
  const [duration, setDuration] = useState<RentalDuration | ''>(
    (searchParams.get('duration') as RentalDuration) || ''
  );
  const [genderPref, setGenderPref] = useState<GenderPreference | ''>(
    (searchParams.get('gender') as GenderPreference) || ''
  );
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [sort, setSort] = useState<ListingFilters['sort']>(
    (searchParams.get('sort') as ListingFilters['sort']) || 'newest'
  );
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(searchText, 350);

  const filters: ListingFilters = useMemo(
    () => ({
      search: debouncedSearch,
      city,
      district,
      accommodation_type: type,
      rental_duration: duration,
      gender_preference: genderPref,
      min_price: minPrice,
      max_price: maxPrice,
      sort,
    }),
    [city, debouncedSearch, district, duration, genderPref, maxPrice, minPrice, sort, type]
  );

  const { listings, totalCount, loading, error, refetch } = usePublicListings({
    filters,
    page,
    pageSize: PAGE_SIZE,
  });

  const districts = city ? EGYPT_CITIES[city] || [] : [];

  const clearFilters = () => {
    setSearchText('');
    setCity('');
    setDistrict('');
    setType('');
    setDuration('');
    setGenderPref('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    searchText || city || district || type || duration || genderPref || minPrice || maxPrice
  );

  const filterControls = (
    <div className="space-y-4">
      <Select
        label="المدينة"
        value={city}
        onChange={(e) => {
          setCity(e.target.value);
          setDistrict('');
          setPage(1);
        }}
      >
        <option value="">كل المدن</option>
        {CITY_LIST.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </Select>

      <Select
        label="المنطقة"
        value={district}
        onChange={(e) => {
          setDistrict(e.target.value);
          setPage(1);
        }}
        disabled={!city}
      >
        <option value="">{city ? 'كل المناطق' : 'اختر المدينة أولًا'}</option>
        {districts.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </Select>

      <Select
        label="نوع السكن"
        value={type}
        onChange={(e) => {
          setType(e.target.value as AccommodationType | '');
          setPage(1);
        }}
      >
        <option value="">الكل</option>
        {Object.entries(ACCOMMODATION_TYPE_LABELS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </Select>

      <Select
        label="مدة الإيجار"
        value={duration}
        onChange={(e) => {
          setDuration(e.target.value as RentalDuration | '');
          setPage(1);
        }}
      >
        <option value="">الكل</option>
        {Object.entries(RENTAL_DURATION_LABELS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </Select>

      <Select
        label="مخصّص لـ"
        value={genderPref}
        onChange={(e) => {
          setGenderPref(e.target.value as GenderPreference | '');
          setPage(1);
        }}
      >
        <option value="">الكل</option>
        {Object.entries(GENDER_PREFERENCE_LABELS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-2 gap-2.5">
        <Input
          label="من سعر"
          type="number"
          min={0}
          placeholder="0"
          value={minPrice}
          onChange={(e) => {
            setMinPrice(e.target.value);
            setPage(1);
          }}
        />
        <Input
          label="إلى سعر"
          type="number"
          min={0}
          placeholder="10000"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          fullWidth
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={clearFilters}
        >
          إعادة تعيين الفلاتر
        </Button>
      )}
    </div>
  );

  return (
    <div className="py-10 lg:py-12">
      <div className="container-page">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-softgray-border pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="section-eyebrow">دليل السكن الجامعي</p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold text-navy sm:text-3xl">
              استكشف السكن المتاح
            </h1>
            <p className="mt-1 text-sm text-softgray-text">
              إعلانات تمت مراجعتها والموافقة على نشرها عبر فريق سَكَني.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-full sm:w-64">
              <Input
                placeholder="ابحث بالمنطقة أو رقم الإعلان..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setPage(1);
                }}
                startIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="w-40">
              <Select
                value={sort}
                onChange={(e) => setSort(e.target.value as ListingFilters['sort'])}
                aria-label="ترتيب النتائج"
              >
                <option value="newest">الأحدث نشرًا</option>
                <option value="featured">المميز أولًا</option>
                <option value="price_asc">السعر: الأقل أولًا</option>
                <option value="price_desc">السعر: الأعلى أولًا</option>
              </Select>
            </div>

            <Button
              variant="outline"
              className="lg:hidden"
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
            >
              تصفية
            </Button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Filters Sidebar */}
          <aside className={`lg:col-span-3 ${mobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-[88px] card-surface p-5">
              <div className="mb-4 flex items-center justify-between border-b border-softgray-border pb-3">
                <h2 className="font-display text-sm font-bold text-navy">خيارات البحث</h2>
                <span className="text-xs text-softgray-text latin-num">{totalCount} نتيجة</span>
              </div>
              {filterControls}
            </div>
          </aside>

          {/* Results */}
          <div className="lg:col-span-9">
            <ListingGrid
              listings={listings}
              loading={loading}
              error={error}
              onRetry={refetch}
              columns={2}
              skeletonCount={6}
              emptyAction={
                hasActiveFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    مسح جميع الفلاتر
                  </Button>
                ) : undefined
              }
            />

            <Pagination
              page={page}
              totalCount={totalCount}
              pageSize={PAGE_SIZE}
              onPageChange={(next) => {
                setPage(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
