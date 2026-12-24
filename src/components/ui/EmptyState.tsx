import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-softgray-border bg-white px-6 py-14 text-center ${className}`}
  >
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-softgray text-primary">
      {icon || <Inbox className="h-6 w-6" />}
    </div>
    <h3 className="mt-4 font-display text-base font-bold text-navy">{title}</h3>
    {description && (
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-softgray-text">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
