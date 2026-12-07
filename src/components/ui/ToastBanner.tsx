import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';

export const ToastBanner: React.FC = () => {
  const { toastMessage } = useFarmer();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-4 bottom-20 z-50 flex justify-center transition-opacity duration-200 md:bottom-6 ${
        toastMessage ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {toastMessage ? (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#276346] bg-[#163828] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
};
