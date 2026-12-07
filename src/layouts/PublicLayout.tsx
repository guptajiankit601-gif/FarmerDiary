import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandMark } from '@/assets/BrandMark';
import { useFarmer } from '@/context/FarmerContext';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, activeFarmer, updateLanguage } = useFarmer();
  const isHi = activeFarmer.language !== 'EN';

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F3] text-[#08090B]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#08090B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#CDF22B]"
      >
        Skip to main content
      </a>

      <header className="sticky top-3 z-40 px-3 sm:px-6">
        <div className="glass-surface glass-navbar-scrolled mx-auto flex min-h-[58px] max-w-[1200px] items-center justify-between gap-2 rounded-full px-3.5 py-2 sm:gap-3 sm:px-5">
          <Link to="/" className="flex items-center gap-2">
            <BrandMark variant="reference" className="h-9 w-9 shrink-0" />
            <span className="font-display text-xs font-extrabold tracking-tight text-[#08090B] uppercase sm:text-base">
              FARMERDIARY
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-3">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-[#08090B]/15 bg-white/85 p-0.5"
            >
              <button
                type="button"
                aria-pressed={isHi}
                onClick={() => updateLanguage('HI')}
                className={`min-h-[30px] cursor-pointer rounded-full px-2 text-xs font-bold sm:px-2.5 ${
                  isHi ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
                }`}
              >
                हिं
              </button>
              <button
                type="button"
                aria-pressed={!isHi}
                onClick={() => updateLanguage('EN')}
                className={`min-h-[30px] cursor-pointer rounded-full px-2 text-xs font-bold sm:px-2.5 ${
                  !isHi ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
                }`}
              >
                EN
              </button>
            </div>

            <Link
              to="/app"
              className="hidden rounded-full px-3 py-2 text-xs font-bold text-[#08090B]/80 hover:bg-[#D9E8E7]/60 sm:inline-flex sm:text-sm"
            >
              {isHi ? 'डेमो डैशबोर्ड' : 'Demo Workspace'}
            </Link>
            <Link
              to="/login"
              className="rounded-full px-2.5 py-2 text-xs font-bold text-[#08090B] hover:opacity-75 sm:px-3 sm:text-sm"
            >
              {isHi ? 'लॉग इन' : 'Login'}
            </Link>
            <Link
              to={isAuthenticated ? '/app' : '/signup'}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#08090B] bg-[#CDF22B] px-3.5 py-1.5 text-xs font-bold text-[#08090B] sm:min-h-[40px] sm:gap-1.5 sm:px-4 sm:text-sm"
            >
              <span>
                {isAuthenticated
                  ? activeFarmer.name.split(' ')[0]
                  : isHi
                    ? 'साइन अप'
                    : 'Sign up'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#08090B]/12 bg-white/45 py-7">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark variant="reference" className="h-7 w-7" />
            <p className="text-xs font-bold text-[#08090B]">
              FARMERDIARY — भारतीय किसानों के लिए AI निर्णय साथी
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#08090B]/70">
            <Link to="/privacy" className="hover:text-[#08090B]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#08090B]">
              Terms &amp; Conditions
            </Link>
            <span>Local Demo Prototype</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
