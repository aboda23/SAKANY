import React from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Building2, DoorOpen, MapPin, Users } from 'lucide-react';
import type { PublicApartment } from '../../types/database';
import {
  ACCOMMODATION_TYPE_LABELS,
  GENDER_PREFERENCE_LABELS,
  PRICING_UNIT_LABELS,
  RENTAL_DURATION_LABELS,
} from '../../lib/constants';
import { formatEGP, getPrimaryImage } from '../../lib/formatters';
import { Badge } from '../ui/Badge';

interface ListingCardProps {
  listing: PublicApartment;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing }) => {
  const imageUrl = getPrimaryImage(listing.images);
  const occupancyPct =
    listing.total_capacity > 0
      ? Math.min(100, Math.round((listing.current_occupants / listing.total_capacity) * 100))
      : 0;

  return (
    <Link
      to={`/listings/${listing.apartment_code}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-softgray-border bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
    >
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-softgray">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-softgray text-softgray-muted">
            <Building2 className="h-8 w-8" />
            <span className="mt-1.5 text-xs">لم تُرفع صور بعد</span>
          </div>
        )}

        <div className="absolute right-3 top-3 flex flex-wrap items-center gap-1.5">
          {listing.is_featured && <Badge tone="gold">مميز</Badge>}
          <Badge tone="navy" className="font-latin text-[11px] bg-navy/90 backdrop-blur-sm">
            {listing.apartment_code}
          </Badge>
        </div>

        <div className="absolute bottom-3 right-3">
          <span className="inline-flex items-center rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-navy shadow-subtle backdrop-blur-sm">
            {ACCOMMODATION_TYPE_LABELS[listing.accommodation_type]}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-softgray-text">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-hover" />
            {listing.city} — {listing.district}
          </span>
          <span className="shrink-0 font-medium text-primary">
            {GENDER_PREFERENCE_LABELS[listing.gender_preference]}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-1 font-display text-base font-bold text-navy transition-colors group-hover:text-primary">
          {listing.title}
        </h3>

        {/* Key Metrics */}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-softgray-text">
          <span className="inline-flex items-center gap-1">
            <DoorOpen className="h-3.5 w-3.5 text-softgray-muted" />
            <span className="latin-num font-semibold text-navy">{listing.rooms_count}</span> غرف
          </span>
          <span className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5 text-softgray-muted" />
            <span className="latin-num font-semibold text-navy">{listing.beds_count}</span> أسرّة
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-softgray-muted" />
            المتاح:{' '}
            <span
              className={`latin-num font-bold ${
                listing.available_places > 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {listing.available_places}
            </span>
            /{listing.total_capacity}
          </span>
        </div>

        {/* Subtle availability bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-softgray">
          <div
            className={`h-full rounded-full transition-all ${
              listing.available_places === 0 ? 'bg-red-500' : 'bg-primary'
            }`}
            style={{ width: `${occupancyPct}%` }}
          />
        </div>

        {/* Price footer */}
        <div className="mt-auto flex items-end justify-between border-t border-softgray-border/80 pt-3.5 mt-4">
          <div>
            <p className="font-display text-lg font-extrabold text-navy latin-num">
              {formatEGP(listing.rental_price)}
            </p>
            <p className="text-[11px] text-softgray-text">
              {RENTAL_DURATION_LABELS[listing.rental_duration]} ·{' '}
              {PRICING_UNIT_LABELS[listing.pricing_unit]}
            </p>
          </div>
          <span className="text-xs font-semibold text-primary transition group-hover:translate-x-[-2px]">
            عرض التفاصيل
          </span>
        </div>
      </div>
    </Link>
  );
};
