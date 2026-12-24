import React, { useState } from 'react';
import { Building2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ApartmentImage } from '../../types/database';

interface ImageGalleryProps {
  images: ApartmentImage[];
  title: string;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, title }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!images || images.length === 0) {
    return (
      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center rounded-xl border border-softgray-border bg-softgray text-softgray-muted">
        <Building2 className="h-12 w-12" />
        <p className="mt-2 text-sm">لا توجد صور مضافة لهذا الإعلان حاليًا</p>
      </div>
    );
  }

  const current = images[activeIndex] || images[0];
  const goNext = () => setActiveIndex((prev) => (prev + 1) % images.length);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-softgray-border bg-softgray">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="block w-full focus:outline-none"
          aria-label="تكبير الصورة"
        >
          <img
            src={current.public_url}
            alt={current.alt_text || title}
            className="aspect-[16/10] w-full object-cover transition duration-300 hover:scale-[1.01]"
          />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-card transition hover:bg-white"
              aria-label="الصورة السابقة"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-card transition hover:bg-white"
              aria-label="الصورة التالية"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 left-3 rounded-md bg-navy/85 px-2.5 py-1 text-xs font-medium text-white latin-num">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`overflow-hidden rounded-lg border-2 transition ${
                idx === activeIndex
                  ? 'border-primary ring-2 ring-primary/15'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={img.public_url}
                alt={img.alt_text || `${title} ${idx + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/92 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={current.public_url}
            alt={current.alt_text || title}
            className="max-h-[85vh] max-w-[92vw] rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
};
