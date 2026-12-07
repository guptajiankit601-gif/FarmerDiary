import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Card } from '@/components/ui/Primitives';

export const TermsPage: React.FC = () => {
  useDocumentTitle('Terms and Conditions');

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#08090B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to FARMERDIARY
      </Link>

      <Card padding="lg" className="space-y-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
            <FileText className="h-5 w-5 text-[#08090B]" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#08090B]">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs text-[#637166]">Last updated: December 2026</p>
          </div>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-[#3D4A40]">
          <h2 className="text-base font-bold text-[#08090B]">1. Advisory Decision Support</h2>
          <p>
            FARMERDIARY provides estimated rupee price ranges, break-even calculations, spray
            windows, and crop care guidance based on historical trends and sample datasets. AI can
            be wrong—always confirm live auction rates at your local APMC mandi and consult your
            nearest Krishi Vigyan Kendra (KVK) before applying high-dosage treatments.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3D4A40]">
          <h2 className="text-base font-bold text-[#08090B]">2. Prototype Scope</h2>
          <p>
            Online mandi slot booking, financial settlements, and verified buyer offers are not
            active in this prototype. All calculations are informational aids for farm planning.
          </p>
        </section>
      </Card>
    </div>
  );
};
