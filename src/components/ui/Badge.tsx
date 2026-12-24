import React from 'react';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'gold' | 'navy';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  info: 'bg-primary-soft text-primary border-primary/20',
  neutral: 'bg-softgray text-softgray-text border-softgray-border',
  gold: 'bg-gold-soft text-navy border-gold/40',
  navy: 'bg-navy text-white border-navy',
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', children, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
