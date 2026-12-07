import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/assets/BrandMark';
import { LandingCopy, LandingLang } from '@/data/landingTranslations';
import { useFarmer } from '@/context/FarmerContext';

interface LandingHeaderProps {
  lang: LandingLang;
  onChangeLang: (lang: LandingLang) => void;
  copy: LandingCopy['nav'];
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  lang,
  onChangeLang,
  copy,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isAuthenticated } = useFarmer();

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6">
      <div className="glass-surface glass-navbar-scrolled mx-auto flex min-h-[58px] max-w-[1200px] items-center justify-between gap-3 rounded-full px-3.5 py-2 sm:px-5">
        <a href="#hero" className="flex shrink-0 items-center gap-2.5">
          <BrandMark variant="reference" className="h-9 w-9" />
          <span className="font-display text-sm font-extrabold tracking-tight text-[#08090B] uppercase sm:text-base">
            FARMERDIARY
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          <a
            href="#how-it-works"
            className="text-sm font-medium text-[#08090B]/85 transition-colors hover:text-[#08090B]"
          >
            {copy.howItWorks}
          </a>
          <a
            href="#features"
            className="text-sm font-medium text-[#08090B]/85 transition-colors hover:text-[#08090B]"
          >
            {copy.features}
          </a>
          <a
            href="#why-farmerdiary"
            className="text-sm font-medium text-[#08090B]/85 transition-colors hover:text-[#08090B]"
          >
            {copy.whyFarmerDiary}
          </a>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-[#08090B]/15 bg-white/75 p-0.5"
          >
            <button
              type="button"
              aria-pressed={lang === 'hi'}
              onClick={() => onChangeLang('hi')}
              className={`min-h-[34px] cursor-pointer rounded-full px-3 text-xs font-bold transition-colors ${
                lang === 'hi'
                  ? 'bg-[#D9E8E7] text-[#08090B]'
                  : 'text-[#08090B]/70 hover:text-[#08090B]'
              }`}
            >
              हिं
            </button>
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => onChangeLang('en')}
              className={`min-h-[34px] cursor-pointer rounded-full px-3 text-xs font-bold transition-colors ${
                lang === 'en'
                  ? 'bg-[#D9E8E7] text-[#08090B]'
                  : 'text-[#08090B]/70 hover:text-[#08090B]'
              }`}
            >
              EN
            </button>
          </div>

          <Link
            to="/login"
            className="px-2.5 py-2 text-sm font-semibold text-[#08090B] transition-opacity hover:opacity-75"
          >
            {copy.login}
          </Link>

          <Link
            to={isAuthenticated ? '/app' : '/signup'}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B] px-5 py-2 text-sm font-bold text-[#08090B] transition-transform hover:-translate-y-0.5"
          >
            {isAuthenticated ? copy.workspaceLink : copy.signup}
          </Link>
        </div>

        {/* Mobile / Tablet Hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => onChangeLang(lang === 'hi' ? 'en' : 'hi')}
            className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border border-[#08090B]/15 bg-[#D9E8E7]/70 px-3 text-xs font-bold text-[#08090B]"
          >
            {lang === 'hi' ? 'EN' : 'हिं'}
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={copy.openMenuLabel}
            aria-expanded={drawerOpen}
            aria-controls="landing-mobile-dialog"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#08090B]/15 bg-white text-[#08090B]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet Modal */}
      {drawerOpen ? (
        <div
          id="landing-mobile-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="FARMERDIARY navigation"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#08090B]/40 p-3 backdrop-blur-xs lg:hidden"
        >
          <div className="w-full max-w-lg rounded-[28px] border border-[#08090B]/15 bg-[#FAF8F3] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#08090B]/10 pb-4">
              <div className="flex items-center gap-2.5">
                <BrandMark variant="reference" className="h-9 w-9" />
                <span className="font-display text-base font-extrabold tracking-tight text-[#08090B]">
                  FARMERDIARY
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={copy.closeMenuLabel}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#08090B]/15 bg-white text-[#08090B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-full border border-[#08090B]/15 bg-white p-1">
              <button
                type="button"
                aria-pressed={lang === 'hi'}
                onClick={() => onChangeLang('hi')}
                className={`min-h-[42px] cursor-pointer rounded-full text-sm font-bold ${
                  lang === 'hi' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/70'
                }`}
              >
                हिन्दी (हिं)
              </button>
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => onChangeLang('en')}
                className={`min-h-[42px] cursor-pointer rounded-full text-sm font-bold ${
                  lang === 'en' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/70'
                }`}
              >
                English (EN)
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-4 space-y-2">
              <a
                href="#how-it-works"
                onClick={() => setDrawerOpen(false)}
                className="block rounded-2xl border border-[#08090B]/10 bg-white px-4 py-3 text-sm font-semibold text-[#08090B]"
              >
                {copy.howItWorks}
              </a>
              <a
                href="#features"
                onClick={() => setDrawerOpen(false)}
                className="block rounded-2xl border border-[#08090B]/10 bg-white px-4 py-3 text-sm font-semibold text-[#08090B]"
              >
                {copy.features}
              </a>
              <a
                href="#why-farmerdiary"
                onClick={() => setDrawerOpen(false)}
                className="block rounded-2xl border border-[#08090B]/10 bg-white px-4 py-3 text-sm font-semibold text-[#08090B]"
              >
                {copy.whyFarmerDiary}
              </a>
            </nav>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                to="/login"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#08090B]/20 bg-white px-4 text-sm font-bold text-[#08090B]"
              >
                {copy.login}
              </Link>
              <Link
                to={isAuthenticated ? '/app' : '/signup'}
                onClick={() => setDrawerOpen(false)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B] px-4 text-sm font-bold text-[#08090B]"
              >
                {isAuthenticated ? copy.workspaceLink : copy.signup}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
};
