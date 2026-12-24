import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const NotFoundPage: React.FC = () => (
  <div className="flex min-h-[65vh] items-center justify-center px-4 py-16">
    <div className="max-w-md text-center">
      <p className="font-latin text-6xl font-bold text-gold">404</p>
      <h1 className="mt-3 font-display text-2xl font-extrabold text-navy">
        الصفحة غير موجودة
      </h1>
      <p className="mt-2 text-sm text-softgray-text">
        الرابط الذي تحاول الوصول إليه غير متاح أو ربما تم نقله.
      </p>
      <Link to="/" className="mt-6 inline-block">
        <Button variant="navy" leftIcon={<Home className="h-4 w-4" />}>
          العودة للرئيسية
        </Button>
      </Link>
    </div>
  </div>
);
