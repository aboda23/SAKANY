import React from 'react';
import { Building2 } from 'lucide-react';
import type { PublicApartment } from '../../types/database';
import { ListingCard } from './ListingCard';
import { ListingCardSkeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState } from '../ui/ErrorState';

interface ListingGridProps {
  listings: PublicApartment[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  columns?: 2 | 3;
  skeletonCount?: number;
}

export const ListingGrid: React.FC<ListingGridProps> = ({
  listings,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'لا توجد إعلانات متاحة حاليًا',
  emptyDescription = 'لم نعثر على وحدات مطابقة لمعايير البحث. يمكنك تعديل الفلاتر أو العودة لاحقًا عند نشر إعلانات جديدة.',
  emptyAction,
  columns = 3,
  skeletonCount = 6,
}) => {
  const gridClass =
    columns === 2
      ? 'grid gap-6 sm:grid-cols-2'
      : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <ListingCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        icon={<Building2 className="h-6 w-6" />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className={gridClass}>
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
};
