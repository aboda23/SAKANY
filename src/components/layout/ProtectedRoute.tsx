import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { UserRole } from '../../types/database';
import { Button } from '../ui/Button';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  children,
}) => {
  const { user, profile, loading, isSuspended, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-offwhite">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-softgray-text">جارٍ التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (isSuspended) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-offwhite p-6">
        <div className="max-w-md rounded-xl border border-red-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-navy">الحساب غير نشط</h1>
          <p className="mt-2 text-sm leading-relaxed text-softgray-text">
            تم {profile.account_status === 'suspended' ? 'إيقاف حسابك مؤقتًا' : 'تعطيل حسابك'}.
            للاستفسار أو إعادة التفعيل يرجى التواصل مع إدارة سَكَني.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => signOut()}>
            تسجيل الخروج
          </Button>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(profile.role)) {
    const redirectTarget =
      profile.role === 'super_admin'
        ? '/admin'
        : profile.role === 'owner'
          ? '/owner'
          : '/';
    return <Navigate to={redirectTarget} replace />;
  }

  return <>{children}</>;
};
