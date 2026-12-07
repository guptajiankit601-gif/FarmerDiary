import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Database, Lock, Scale } from 'lucide-react';
import { BrandMark } from '@/assets/BrandMark';
import { LandingCopy } from '@/data/landingTranslations';

interface LandingTrustAndFooterProps {
  transparency: LandingCopy['transparency'];
  finalCta: LandingCopy['finalCta'];
  footer: LandingCopy['footer'];
}

const TRUST_ICONS = [Scale, Database, Lock];

export const LandingTrustAndFooter: React.FC<LandingTrustAndFooterProps> = ({
  transparency,
  finalCta,
  footer,
}) => {
  return (
    <>
      {/* Section 5: Transparency / Honest by Design */}
      <section
        id="honest-by-design"
        className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-18"
      >
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold tracking-[0.14em] text-[#08090B]/65 uppercase">
            {transparency.eyebrow}
          </p>
          <h2 className="landing-h2 mt-2">
            {transparency.heading}
            <span
              className="ml-2 inline-block h-2.5 w-2.5 rounded-full bg-[#CDF22B]"
              aria-hidden="true"
            />
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {transparency.cards.map((card, index) => {
            const Icon = TRUST_ICONS[index] ?? Scale;
            return (
              <div
                key={card.title}
                className="glass-solid-frost flex flex-col justify-between rounded-[24px] p-6"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]/85 text-[#08090B]">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#08090B]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#08090B]/72">
                    {card.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#08090B]/10 pt-3 text-xs font-semibold text-[#08090B]/65">
                  {card.meta}
                </p>
              </div>
            );
          })}
        </div>

        {/* Disclaimer Box */}
        <div className="mt-6 rounded-[22px] border border-[#CC5500]/25 bg-white/85 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#CC5500]"
              aria-hidden="true"
            />
            <div className="space-y-1.5 text-sm leading-relaxed text-[#08090B]/80">
              <p className="font-medium">{transparency.disclaimerEnglish}</p>
              {transparency.disclaimerHindi ? (
                <p className="font-medium">{transparency.disclaimerHindi}</p>
              ) : null}
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs font-medium text-[#08090B]/60">
          {transparency.scopeFootnote}
        </p>
      </section>

      {/* Section 6: Final CTA */}
      <section id="final-cta" className="mx-auto max-w-[1200px] px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="glass-solid-frost relative overflow-hidden rounded-[32px] p-7 sm:p-11">
          {/* Decorative right-side Sage-Teal arch + lime dot */}
          <div
            className="pointer-events-none absolute -right-10 -bottom-10 hidden h-64 w-64 rounded-t-full bg-[#D9E8E7]/80 md:block"
            aria-hidden="true"
          >
            <span className="absolute top-6 left-10 h-3.5 w-3.5 rounded-full bg-[#CDF22B] ring-2 ring-[#08090B]/15" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-bold tracking-[0.14em] text-[#08090B]/65 uppercase">
              {finalCta.eyebrow}
            </p>
            <h2 className="landing-h2 mt-2">
              {finalCta.heading}
              <span
                className="ml-2 inline-block h-2.5 w-2.5 rounded-full bg-[#CDF22B]"
                aria-hidden="true"
              />
            </h2>
            <p className="mt-3 text-sm text-[#08090B]/75 sm:text-base">{finalCta.subtitle}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B] px-7 py-3 text-sm font-bold text-[#08090B] transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                {finalCta.primaryCta}
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#08090B]/20 bg-white px-6 py-3 text-sm font-semibold text-[#08090B] hover:bg-[#FAF8F3] sm:text-base"
              >
                {finalCta.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#08090B]/12 bg-white/45 py-10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BrandMark variant="reference" className="h-8 w-8" />
                <span className="font-display text-sm font-extrabold tracking-tight text-[#08090B] uppercase">
                  FARMERDIARY
                </span>
              </Link>
              <p className="mt-2 text-xs font-medium text-[#08090B]/65">{footer.tagline}</p>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#08090B]/80">
              <a href="#how-it-works" className="hover:text-[#08090B]">
                {footer.howItWorks}
              </a>
              <a href="#features" className="hover:text-[#08090B]">
                {footer.features}
              </a>
              <Link to="/privacy" className="hover:text-[#08090B]">
                {footer.privacy}
              </Link>
              <Link to="/terms" className="hover:text-[#08090B]">
                {footer.terms}
              </Link>
            </nav>
          </div>

          <div className="mt-8 border-t border-[#08090B]/10 pt-5 text-xs text-[#08090B]/55">
            {footer.copyright}
          </div>
        </div>
      </footer>
    </>
  );
};
