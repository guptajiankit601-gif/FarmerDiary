import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Card } from '@/components/ui/Primitives';

export const PrivacyPage: React.FC = () => {
  useDocumentTitle('Privacy Policy');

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
            <Lock className="h-5 w-5 text-[#08090B]" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#08090B]">
              Farmer Data Privacy Policy
            </h1>
            <p className="text-xs text-[#637166]">Last updated: December 2026</p>
          </div>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-[#3D4A40]">
          <h2 className="text-base font-bold text-[#08090B]">1. Your Farm Data Belongs to You</h2>
          <p>
            FARMERDIARY stores your profile, plot records, expense diary, warehouse lots, and
            diagnostic scan history locally inside your browser&apos;s storage (`localStorage`).
            We do not sell, broker, or share farmer crop data or personal contact details with
            third-party lenders, input companies, or advertisers.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3D4A40]">
          <h2 className="text-base font-bold text-[#08090B]">2. Delete Anytime</h2>
          <p>
            You can clear all stored farm diary entries, scenarios, and account details at any
            time using the &ldquo;Reset Demo&rdquo; control in the workspace sidebar or by
            clearing browser site data.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3D4A40]">
          <h2 className="text-base font-bold text-[#08090B]">3. Crop Photos &amp; Location</h2>
          <p>
            District selection is used solely to match nearby APMC mandis and local weather spray
            windows. Leaf photos uploaded in the Disease Scanner stay in your local browser session.
          </p>
        </section>
      </Card>
    </div>
  );
};
