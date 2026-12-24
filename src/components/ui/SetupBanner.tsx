import React from 'react';
import { FlaskConical } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';

export const SetupBanner: React.FC = () => {
  if (isSupabaseConfigured) return null;
  return (
    <div className="border-b border-gold/40 bg-gold-soft px-4 py-2 text-navy">
      <div className="container-page flex flex-wrap items-center justify-center gap-2 text-center text-xs">
        <FlaskConical className="h-3.5 w-3.5 shrink-0 text-gold-hover" />
        <span>
          <strong>وضع التجربة المحلي:</strong> المنصة تعمل الآن بحسابات تجريبية (طالب / مالك / أدمن)
          ووحدتين سكنيتين للمعاينة — جميع البيانات محفوظة محليًا حتى تربط مشروع{' '}
          <code dir="ltr" className="inline-block font-latin font-semibold">
            Supabase
          </code>
          .
        </span>
      </div>
    </div>
  );
};
