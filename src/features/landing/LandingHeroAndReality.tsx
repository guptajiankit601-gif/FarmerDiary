import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CheckCircle2, Cloud, IndianRupee, Mic, Sprout } from 'lucide-react';
import { HeroTabKey, LandingCopy } from '@/data/landingTranslations';

interface LandingHeroProps {
  hero: LandingCopy['hero'];
  reality: LandingCopy['reality'];
}

export const LandingHeroAndReality: React.FC<LandingHeroProps> = ({ hero, reality }) => {
  const [activeTab, setActiveTab] = useState<HeroTabKey>('other_mandi');

  const currentTab =
    hero.tabs.find((tab) => tab.key === activeTab) ?? hero.tabs[hero.tabs.length - 1];

  return (
    <>
      {/* Hero Section */}
      <section
        id="hero"
        className="mx-auto flex min-h-[calc(100dvh-86px)] max-w-[1200px] items-center overflow-x-clip px-4 py-10 sm:px-6 lg:py-16"
      >
        <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#08090B]/70 uppercase">
              {hero.eyebrow}
            </p>

            <h1 className="landing-h1 mt-4">
              <span className="block">{hero.line1}</span>
              <span className="block">{hero.line2}</span>
              <span className="relative inline-block">
                <span className="relative z-10">{hero.line3Underline}</span>
                {/* Soft teal organic brush stroke */}
                <svg
                  viewBox="0 0 280 18"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 left-0 z-0 h-3.5 w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M4 11C72 5 186 4 276 11"
                    stroke="#A8C9C8"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  className="ml-1.5 inline-block h-3 w-3 rounded-full bg-[#CDF22B]"
                  aria-hidden="true"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#08090B]/72 sm:text-lg">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B] px-7 py-3 text-sm font-bold text-[#08090B] shadow-xs transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                {hero.primaryCta}
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#08090B]/20 bg-white/85 px-6 py-3 text-sm font-semibold text-[#08090B] transition-colors hover:bg-white sm:text-base"
              >
                <span>{hero.secondaryCta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-5 text-xs font-medium text-[#08090B]/60">{hero.microCopy}</p>
          </div>

          {/* Right Interactive Decision Preview Card */}
          <div className="relative mx-auto w-full max-w-[490px] lg:col-span-6">
            {/* Soft Sage-Teal Arch Backdrop */}
            <div
              className="relative mx-auto flex items-center justify-center rounded-t-[240px] rounded-b-[28px] bg-[#D9E8E7]/75 px-5 pt-10 pb-8 sm:px-8"
            >
              {/* Accent lime dot top right */}
              <span
                className="absolute top-8 right-12 h-3 w-3 rounded-full bg-[#CDF22B] ring-2 ring-[#08090B]/15"
                aria-hidden="true"
              />

              {/* Floating agricultural & voice/market squircle chips */}
              <div
                className="absolute top-10 left-1 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#08090B]/10 bg-white shadow-md sm:top-12 sm:-left-5 sm:h-11 sm:w-11"
                aria-hidden="true"
                title="Voice input"
              >
                <Mic className="h-4.5 w-4.5 text-[#08090B] sm:h-5 sm:w-5" />
              </div>
              <div
                className="absolute top-14 right-1 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#08090B]/10 bg-white shadow-md sm:top-16 sm:-right-5 sm:h-11 sm:w-11"
                aria-hidden="true"
                title="Weather care"
              >
                <Cloud className="h-4.5 w-4.5 text-[#08090B] sm:h-5 sm:w-5" />
              </div>
              <div
                className="absolute bottom-12 left-1 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#08090B]/10 bg-white shadow-md sm:bottom-14 sm:-left-5 sm:h-11 sm:w-11"
                aria-hidden="true"
                title="Crop health"
              >
                <Sprout className="h-4.5 w-4.5 text-[#08090B] sm:h-5 sm:w-5" />
              </div>
              <div
                className="absolute right-1 bottom-12 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#08090B]/10 bg-white shadow-md sm:-right-4 sm:bottom-14 sm:h-11 sm:w-11"
                aria-hidden="true"
                title="Net rupee profit"
              >
                <IndianRupee className="h-4.5 w-4.5 text-[#08090B] sm:h-5 sm:w-5" />
              </div>

              {/* Frosted Decision Preview Card */}
              <div className="glass-frost w-full rounded-[26px] p-5 sm:p-6">
                <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#08090B]/15" aria-hidden="true" />

                <div className="flex items-center justify-between border-b border-[#08090B]/10 pb-3">
                  <span className="font-display text-base font-bold text-[#08090B]">
                    {hero.previewHeaderCrop}
                  </span>
                  <span className="text-xs font-bold tracking-wider text-[#08090B]/60 uppercase">
                    {hero.previewHeaderSeason}
                  </span>
                </div>

                {/* 3 Interactive Decision Tabs */}
                <div
                  role="tablist"
                  aria-label={hero.previewGroupLabel}
                  className="mt-4 grid grid-cols-3 gap-1.5 rounded-full border border-[#08090B]/10 bg-[#FAF8F3]/90 p-1.5"
                >
                  {hero.tabs.map((tab) => {
                    const selected = tab.key === currentTab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab.key)}
                        className={`relative flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-center text-xs font-bold leading-tight transition-colors ${
                          selected
                            ? 'bg-[#A8C9C8] text-[#08090B] shadow-xs'
                            : 'text-[#08090B]/70 hover:text-[#08090B]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {selected ? (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-[#CDF22B] ring-1 ring-[#08090B]/30"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Price Range Output */}
                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-2xl font-extrabold tracking-tight text-[#08090B] tabular-nums sm:text-3xl">
                      {currentTab.range}
                    </span>
                    <span className="text-xs font-semibold text-[#08090B]/65">
                      {currentTab.unit}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold text-[#08090B] ${
                        currentTab.confidenceTone === 'lime'
                          ? 'border-[#08090B]/30 bg-[#CDF22B]'
                          : 'border-[#08090B]/15 bg-[#D9E8E7]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {currentTab.confidence}
                    </span>
                  </div>

                  <p className="mt-3 min-h-[42px] text-xs leading-relaxed text-[#08090B]/75 sm:text-sm">
                    {currentTab.note}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center rounded-full border border-[#08090B]/10 bg-[#D9E8E7]/75 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#08090B]/75 uppercase">
                {hero.previewSampleBadge}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Ground Reality */}
      <section
        id="why-farmerdiary"
        className="border-y border-[#08090B]/12 bg-white/45 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.14em] text-[#08090B]/65 uppercase">
              {reality.eyebrow}
            </p>
            <h2 className="landing-h2 mt-2">
              {reality.heading}
              <span
                className="ml-2 inline-block h-2.5 w-2.5 rounded-full bg-[#CDF22B]"
                aria-hidden="true"
              />
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {reality.stats.map((stat) => (
              <div
                key={stat.value}
                className="rounded-3xl border border-[#08090B]/10 bg-[#FAF8F3] p-6"
              >
                <p className="font-display text-4xl font-extrabold tracking-tight text-[#08090B] tabular-nums sm:text-5xl">
                  {stat.value}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed font-medium text-[#08090B]/75 sm:text-base">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs font-medium text-[#08090B]/60">{reality.source}</p>
        </div>
      </section>
    </>
  );
};
