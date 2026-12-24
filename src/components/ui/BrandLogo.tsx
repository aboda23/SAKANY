import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  to = '/',
}) => {
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const arSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const subSize = size === 'sm' ? 'text-[10px]' : 'text-[11px]';

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/sakany-icon.png"
        alt="شعار سَكَني"
        className={`${iconSize} shrink-0 rounded-lg object-cover ${
          variant === 'light' ? 'ring-1 ring-white/20' : 'shadow-subtle'
        }`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${arSize} ${
            variant === 'light' ? 'text-white' : 'text-navy'
          }`}
        >
          سكني
        </span>
        <span
          className={`mt-1 font-medium ${subSize} ${
            variant === 'light' ? 'text-gold' : 'text-gold-hover'
          }`}
        >
          سكن الطلاب
        </span>
      </span>
    </span>
  );

  if (!to) return content;

  return (
    <Link
      to={to}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {content}
    </Link>
  );
};
