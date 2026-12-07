import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Calculator,
  CalendarRange,
  BookOpenText,
  CloudSun,
  Warehouse,
  Mic,
  ArrowUpRight,
} from 'lucide-react';
import { BentoFeatureCard, JourneyKey, LandingCopy } from '@/data/landingTranslations';

interface LandingJourneysAndFeaturesProps {
  howItWorks: LandingCopy['howItWorks'];
  features: LandingCopy['features'];
}

const FEATURE_ICONS: Record<
  BentoFeatureCard['iconKey'],
  React.ComponentType<{ className?: string }>
> = {
  mandi: TrendingUp,
  profit: Calculator,
  planner: CalendarRange,
  diary: BookOpenText,
  care: CloudSun,
  warehouse: Warehouse,
  assistant: Mic,
};

export const LandingJourneysAndFeatures: React.FC<LandingJourneysAndFeaturesProps> = ({
  howItWorks,
  features,
}) => {
  const [activeJourney, setActiveJourney] = useState<JourneyKey>('sell');

  const currentJourney =
    howItWorks.journeys.find((j) => j.key === activeJourney) ?? howItWorks.journeys[0];

  return (
    <>
      {/* Section 3: How It Works (3 Interactive Journeys) */}
      <section id="how-it-works" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.14em] text-[#08090B]/65 uppercase">
            {howItWorks.eyebrow}
          </p>
          <h2 className="landing-h2 mt-2">
            {howItWorks.heading}
            <span
              className="ml-2 inline-block h-2.5 w-2.5 rounded-full bg-[#CDF22B]"
              aria-hidden="true"
            />
          </h2>
          <p className="mt-3 text-sm text-[#08090B]/72 sm:text-base">{howItWorks.subtitle}</p>
        </div>

        {/* Interactive Journey Selector Tabs */}
        <div
          role="tablist"
          aria-label="Farmer journeys"
          className="mx-auto mt-8 flex max-w-md justify-center gap-2 rounded-full border border-[#08090B]/12 bg-white/80 p-1.5"
        >
          {howItWorks.journeys.map((j) => {
            const active = j.key === activeJourney;
            return (
              <button
                key={j.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveJourney(j.key)}
                className={`min-h-[42px] flex-1 cursor-pointer rounded-full px-3 text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]'
                    : 'text-[#08090B]/70 hover:text-[#08090B]'
                }`}
              >
                {j.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Connected Flow Diagram */}
        <div className="glass-solid-frost mt-8 rounded-[28px] p-5 sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            {/* Origin: Ask -> FarmerDiary Hub */}
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:col-span-4">
              <Link
                to="/chat"
                className="flex-1 rounded-2xl border border-[#08090B]/15 bg-[#FAF8F3] p-4 transition-colors hover:border-[#08090B]"
              >
                <span className="block text-sm font-extrabold text-[#08090B]">
                  {howItWorks.askTitle}
                </span>
                <span className="mt-0.5 block text-xs font-medium text-[#08090B]/65">
                  {howItWorks.askSub}
                </span>
              </Link>

              <span className="hidden text-lg font-bold text-[#08090B]/40 sm:inline" aria-hidden="true">
                →
              </span>

              <Link
                to="/app"
                className="flex-1 rounded-2xl border border-[#08090B] bg-[#A8C9C8] p-4 shadow-xs transition-transform hover:-translate-y-0.5"
              >
                <span className="block font-display text-sm font-extrabold text-[#08090B]">
                  {howItWorks.hubTitle}
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-[#08090B]/80">
                  {howItWorks.hubSub}
                </span>
              </Link>
            </div>

            {/* 3 Connected Journey Rows */}
            <div className="space-y-3 lg:col-span-8">
              {howItWorks.journeys.map((journey) => {
                const isSelected = journey.key === activeJourney;
                return (
                  <div
                    key={journey.key}
                    onClick={() => setActiveJourney(journey.key)}
                    className={`grid cursor-pointer grid-cols-1 items-center gap-2.5 rounded-2xl border p-3 transition-all sm:grid-cols-12 ${
                      isSelected
                        ? 'border-[#08090B] bg-[#D9E8E7]/65 shadow-xs'
                        : 'border-[#08090B]/10 bg-[#FAF8F3]/75 opacity-60 hover:opacity-90'
                    }`}
                  >
                    {/* Journey Pill Label */}
                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => setActiveJourney(journey.key)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#08090B] uppercase"
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? 'bg-[#CDF22B] ring-1 ring-[#08090B]' : 'bg-[#08090B]/25'
                          }`}
                          aria-hidden="true"
                        />
                        {journey.tabLabel}
                      </button>
                    </div>

                    {/* Step 1 */}
                    <div className="sm:col-span-3">
                      <Link
                        to={journey.step1.route}
                        onClick={(e) => e.stopPropagation()}
                        className="block rounded-xl border border-[#08090B]/12 bg-white px-3 py-2 transition-colors hover:border-[#08090B]"
                      >
                        <span className="block text-xs font-bold text-[#08090B]">
                          {journey.step1.title}
                        </span>
                        <span className="block text-[11px] text-[#08090B]/60">
                          {journey.step1.sublabel}
                        </span>
                      </Link>
                    </div>

                    {/* Step 2 */}
                    <div className="sm:col-span-3">
                      <Link
                        to={journey.step2.route}
                        onClick={(e) => e.stopPropagation()}
                        className="block rounded-xl border border-[#08090B]/12 bg-white px-3 py-2 transition-colors hover:border-[#08090B]"
                      >
                        <span className="block text-xs font-bold text-[#08090B]">
                          {journey.step2.title}
                        </span>
                        <span className="block text-[11px] text-[#08090B]/60">
                          {journey.step2.sublabel}
                        </span>
                      </Link>
                    </div>

                    {/* Outcome Node */}
                    <div className="sm:col-span-4">
                      <Link
                        to={journey.outcome.route}
                        onClick={(e) => e.stopPropagation()}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                          isSelected
                            ? 'border-[#08090B] bg-[#A8C9C8] text-[#08090B]'
                            : 'border-[#08090B]/15 bg-white text-[#08090B]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block truncate text-xs font-extrabold">
                            {journey.outcome.title}
                          </span>
                          <span className="block text-[11px] text-[#08090B]/70">
                            {journey.outcome.sublabel}
                          </span>
                        </div>
                        <span
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                            isSelected ? 'bg-[#CDF22B]' : 'bg-[#FAF8F3]'
                          }`}
                          aria-hidden="true"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#08090B]" />
                        </span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#08090B]/10 pt-4">
            <p className="text-sm font-semibold text-[#08090B]">{currentJourney.caption}</p>
            <Link
              to={currentJourney.outcome.route}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-4 py-1.5 text-xs font-bold text-[#08090B]"
            >
              <span>{currentJourney.outcome.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Seven Feature Cards (Asymmetric Bento Grid) */}
      <section id="features" className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold tracking-[0.14em] text-[#08090B]/65 uppercase">
            {features.eyebrow}
          </p>
          <h2 className="landing-h2 mt-2">
            {features.heading}
            <span
              className="ml-2 inline-block h-2.5 w-2.5 rounded-full bg-[#CDF22B]"
              aria-hidden="true"
            />
          </h2>
          <p className="mt-2.5 text-sm text-[#08090B]/72 sm:text-base">{features.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-10">
          {features.cards.map((card) => {
            const Icon = FEATURE_ICONS[card.iconKey];
            return (
              <Link
                key={card.id}
                to={card.route}
                className={`glass-solid-frost group flex min-h-[195px] flex-col justify-between rounded-[24px] p-5 transition-all hover:-translate-y-0.5 hover:border-[#08090B]/35 ${card.colSpanClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]/85 text-[#08090B] transition-colors group-hover:bg-[#CDF22B]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#08090B]/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#08090B]"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-6">
                  <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-[#08090B]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#08090B]/72">
                    {card.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
};
