import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Card } from '@/components/ui/Primitives';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page Not Found');

  return (
    <div className="mx-auto flex max-w-xl justify-center px-4 py-16">
      <Card padding="lg" className="w-full text-center">
        <p className="text-xs font-bold tracking-wider text-[#B45309] uppercase">404</p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#163828]">
          This field path does not exist
        </h1>
        <p className="mt-2 text-sm text-[#3D4A40]">
          Return to your FARMERDIARY Decision Hub or home overview.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/app"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#163828] px-4 py-2 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Open Decision Hub
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#CFC6B2] px-4 py-2 text-sm font-semibold text-[#163828]"
          >
            Home
          </Link>
        </div>
      </Card>
    </div>
  );
};
