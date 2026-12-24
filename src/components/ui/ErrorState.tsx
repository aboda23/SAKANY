import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'تعذّر تحميل البيانات',
  message,
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/40 px-6 py-12 text-center">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-700">
      <AlertTriangle className="h-5 w-5" />
    </div>
    <h3 className="mt-3.5 font-display text-base font-bold text-navy">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-softgray-text">{message}</p>
    {onRetry && (
      <Button
        variant="outline"
        size="sm"
        className="mt-5"
        onClick={onRetry}
        leftIcon={<RefreshCw className="h-4 w-4" />}
      >
        إعادة المحاولة
      </Button>
    )}
  </div>
);
