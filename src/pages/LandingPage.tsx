import React, { useEffect, useState } from 'react';
import { LANDING_COPY, LandingLang } from '@/data/landingTranslations';
import { LandingHeader } from '@/features/landing/LandingHeader';
import { LandingHeroAndReality } from '@/features/landing/LandingHeroAndReality';
import { LandingJourneysAndFeatures } from '@/features/landing/LandingJourneysAndFeatures';
import { LandingTrustAndFooter } from '@/features/landing/LandingTrustAndFooter';
import { useFarmer } from '@/context/FarmerContext';

export const LandingPage: React.FC = () => {
  const { activeFarmer, updateLanguage } = useFarmer();
  const [lang, setLang] = useState<LandingLang>(
    activeFarmer.language === 'EN' ? 'en' : 'hi',
  );

  const copy = LANDING_COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'hi'
        ? 'FARMERDIARY — सही मंडी। सही समय। सही मुनाफ़ा।'
        : 'FARMERDIARY — Right mandi. Right time. Right profit.';
    return () => {
      document.documentElement.lang = 'en';
    };
  }, [lang]);

  const handleLanguageChange = (next: LandingLang) => {
    setLang(next);
    updateLanguage(next === 'hi' ? 'HI' : 'EN');
  };

  return (
    <div className="min-h-dvh bg-[#FAF8F3] text-[#08090B]">
      <a
        href="#landing-main"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#08090B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#CDF22B]"
      >
        Skip to main content
      </a>

      <LandingHeader lang={lang} onChangeLang={handleLanguageChange} copy={copy.nav} />

      <main id="landing-main">
        <LandingHeroAndReality hero={copy.hero} reality={copy.reality} />
        <LandingJourneysAndFeatures
          howItWorks={copy.howItWorks}
          features={copy.features}
        />
        <LandingTrustAndFooter
          transparency={copy.transparency}
          finalCta={copy.finalCta}
          footer={copy.footer}
        />
      </main>
    </div>
  );
};
