import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export const AuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const finish = async () => {
      await supabase.auth.getSession();
      navigate('/', { replace: true });
    };
    finish();
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-offwhite">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-softgray-text">جارٍ إتمام تفعيل الحساب...</p>
      </div>
    </div>
  );
};
