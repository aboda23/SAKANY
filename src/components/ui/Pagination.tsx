import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalCount,
  pageSize,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalCount / pageSize);
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.min(totalPages, page + 2)
  );

  return (
    <nav aria-label="التنقل بين الصفحات" className="mt-8 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-softgray-border bg-white px-3 text-xs font-medium text-navy transition hover:bg-softgray disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronRight className="h-4 w-4" />
        السابق
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`h-9 min-w-[36px] rounded-lg border px-2.5 text-xs font-semibold latin-num transition ${
            p === page
              ? 'border-navy bg-navy text-white'
              : 'border-softgray-border bg-white text-navy hover:bg-softgray'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-softgray-border bg-white px-3 text-xs font-medium text-navy transition hover:bg-softgray disabled:cursor-not-allowed disabled:opacity-45"
      >
        التالي
        <ChevronLeft className="h-4 w-4" />
      </button>
    </nav>
  );
};
