import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Calculator,
  CheckCircle2,
  Database,
  IndianRupee,
  RefreshCw,
  Scale,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';
import { useFormAccessibilitySync } from '@/hooks/useFormValidation';
import { MANDI_CROPS, MANDI_PRICES } from '@/data/indianStatesAndMandis';
import {
  CROP_NET_REALISATION_DEFAULTS,
  calculateNetRealisation,
  evaluateSellVsStoreVsAlternate,
} from '@/services/netRealisationEngine';
import { formatINR } from '@/utils/formatters';
import { Badge, Button, Card, PageHeader, StatCard } from '@/components/ui/Primitives';
import {
  NetRealisationWaterfallChart,
  ThreeWayComparisonChart,
} from '@/components/charts/FarmCharts';

export const ProfitCalculator: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAccessibilitySync(formRef);

  const { activeFarmer, diary, profitScenarios, saveProfitScenario, showToast } = useFarmer();
  const isHi = activeFarmer.language !== 'EN';

  const initialCrop =
    CROP_NET_REALISATION_DEFAULTS[activeFarmer.primaryCrops[0] ?? 'Wheat']
      ? (activeFarmer.primaryCrops[0] ?? 'Wheat')
      : 'Wheat';

  const initialDefaults = CROP_NET_REALISATION_DEFAULTS[initialCrop];

  // Core Calculator Inputs
  const [crop, setCrop] = useState<string>(initialCrop);
  const [quantityQuintals, setQuantityQuintals] = useState<number>(initialDefaults.quantityQuintals);
  const [mandiPrice, setMandiPrice] = useState<number>(initialDefaults.mandiPricePerQuintal);
  const [commissionPct, setCommissionPct] = useState<number>(initialDefaults.commissionPct);
  const [mandiFeePct, setMandiFeePct] = useState<number>(initialDefaults.mandiFeePct);
  const [shrinkagePct, setShrinkagePct] = useState<number>(initialDefaults.shrinkagePct);
  const [transportCost, setTransportCost] = useState<number>(initialDefaults.transportCostPerQuintal);
  const [loadingCost, setLoadingCost] = useState<number>(initialDefaults.loadingCostPerQuintal);
  const [unloadingCost, setUnloadingCost] = useState<number>(initialDefaults.unloadingCostPerQuintal);
  const [otherExpenses, setOtherExpenses] = useState<number>(initialDefaults.otherExpensesPerQuintal);
  const [seasonExpenses, setSeasonExpenses] = useState<number>(
    initialDefaults.seasonCultivationExpenses,
  );

  // Store Scenario Inputs
  const [monthsToStore, setMonthsToStore] = useState<number>(1);
  const [storageCostPerMonth, setStorageCostPerMonth] = useState<number>(
    initialDefaults.storageCostPerQtlMonth,
  );
  const [interestRatePct, setInterestRatePct] = useState<number>(1.0);
  const [extraStorageShrinkagePct, setExtraStorageShrinkagePct] = useState<number>(
    initialDefaults.extraStorageShrinkagePct,
  );
  const [expectedFutureLow, setExpectedFutureLow] = useState<number>(
    Math.round(initialDefaults.mandiPricePerQuintal * initialDefaults.futureLowMultiplier),
  );
  const [expectedFutureHigh, setExpectedFutureHigh] = useState<number>(
    Math.round(initialDefaults.mandiPricePerQuintal * initialDefaults.futureHighMultiplier),
  );

  // Alternate Mandi Inputs
  const [altMandiName, setAltMandiName] = useState<string>(initialDefaults.altMandiName);
  const [altMandiDistrict, setAltMandiDistrict] = useState<string>(initialDefaults.altMandiDistrict);
  const [altMandiPrice, setAltMandiPrice] = useState<number>(initialDefaults.altMandiPricePerQuintal);
  const [additionalTransport, setAdditionalTransport] = useState<number>(
    initialDefaults.additionalTransportPerQuintal,
  );

  const diaryExpenseSum = useMemo(
    () =>
      diary
        .filter((d) => d.flow === 'expense')
        .reduce((acc, item) => acc + item.amountINR, 0),
    [diary],
  );

  const handleCropChange = (nextCrop: string) => {
    setCrop(nextCrop);
    const def = CROP_NET_REALISATION_DEFAULTS[nextCrop];
    if (!def) return;
    setQuantityQuintals(def.quantityQuintals);
    setMandiPrice(def.mandiPricePerQuintal);
    setCommissionPct(def.commissionPct);
    setMandiFeePct(def.mandiFeePct);
    setShrinkagePct(def.shrinkagePct);
    setTransportCost(def.transportCostPerQuintal);
    setLoadingCost(def.loadingCostPerQuintal);
    setUnloadingCost(def.unloadingCostPerQuintal);
    setOtherExpenses(def.otherExpensesPerQuintal);
    setSeasonExpenses(def.seasonCultivationExpenses);
    setStorageCostPerMonth(def.storageCostPerQtlMonth);
    setExtraStorageShrinkagePct(def.extraStorageShrinkagePct);
    setExpectedFutureLow(Math.round(def.mandiPricePerQuintal * def.futureLowMultiplier));
    setExpectedFutureHigh(Math.round(def.mandiPricePerQuintal * def.futureHighMultiplier));
    setAltMandiName(def.altMandiName);
    setAltMandiDistrict(def.altMandiDistrict);
    setAltMandiPrice(def.altMandiPricePerQuintal);
    setAdditionalTransport(def.additionalTransportPerQuintal);
  };

  const cropDef = CROP_NET_REALISATION_DEFAULTS[crop] ?? CROP_NET_REALISATION_DEFAULTS.Wheat;

  const breakdown = useMemo(
    () =>
      calculateNetRealisation({
        crop,
        quantityQuintals,
        mandiPricePerQuintal: mandiPrice,
        commissionPct,
        mandiFeePct,
        shrinkagePct,
        transportCostPerQuintal: transportCost,
        loadingCostPerQuintal: loadingCost,
        unloadingCostPerQuintal: unloadingCost,
        otherExpensesPerQuintal: otherExpenses,
        seasonCultivationExpenses: seasonExpenses,
      }),
    [
      crop,
      quantityQuintals,
      mandiPrice,
      commissionPct,
      mandiFeePct,
      shrinkagePct,
      transportCost,
      loadingCost,
      unloadingCost,
      otherExpenses,
      seasonExpenses,
    ],
  );

  const decision = useMemo(
    () =>
      evaluateSellVsStoreVsAlternate(
        {
          crop,
          quantityQuintals,
          mandiPricePerQuintal: mandiPrice,
          commissionPct,
          mandiFeePct,
          shrinkagePct,
          transportCostPerQuintal: transportCost,
          loadingCostPerQuintal: loadingCost,
          unloadingCostPerQuintal: unloadingCost,
          otherExpensesPerQuintal: otherExpenses,
          seasonCultivationExpenses: seasonExpenses,
        },
        {
          monthsToStore,
          storageCostPerQuintalPerMonth: storageCostPerMonth,
          interestRatePctPerMonth: interestRatePct,
          extraStorageShrinkagePct,
          expectedPriceLowPerQuintal: expectedFutureLow,
          expectedPriceHighPerQuintal: expectedFutureHigh,
        },
        {
          mandiName: altMandiName,
          district: altMandiDistrict,
          alternatePricePerQuintal: altMandiPrice,
          additionalTransportPerQuintal: additionalTransport,
        },
        cropDef.isPerishable,
      ),
    [
      crop,
      quantityQuintals,
      mandiPrice,
      commissionPct,
      mandiFeePct,
      shrinkagePct,
      transportCost,
      loadingCost,
      unloadingCost,
      otherExpenses,
      seasonExpenses,
      monthsToStore,
      storageCostPerMonth,
      interestRatePct,
      extraStorageShrinkagePct,
      expectedFutureLow,
      expectedFutureHigh,
      altMandiName,
      altMandiDistrict,
      altMandiPrice,
      additionalTransport,
      cropDef.isPerishable,
    ],
  );

  const waterfallData = [
    { label: 'Gross Price', amount: Math.round(mandiPrice), tone: 'gross' as const },
    {
      label: 'Comm+Fee+Shrink',
      amount: Math.round(
        breakdown.commissionPerQuintal +
          breakdown.mandiFeePerQuintal +
          breakdown.shrinkagePerQuintal,
      ),
      tone: 'deduction' as const,
    },
    {
      label: 'Freight+Load+Other',
      amount: Math.round(breakdown.logisticsTotalPerQuintal),
      tone: 'deduction' as const,
    },
    {
      label: 'Net / Qtl',
      amount: Math.max(0, Math.round(breakdown.netPerQuintal)),
      tone: 'net' as const,
    },
  ];

  const comparisonChartData = [
    {
      option: isHi ? 'अभी बेचें' : 'Sell Now',
      netPerQuintal: Math.round(decision.sellNow.netPerQuintalMid),
      estimatedProfit: Math.round(decision.sellNow.estimatedProfitMid),
      isWinner: decision.recommended === 'SELL_NOW',
    },
    {
      option: isHi ? 'स्टोर करें' : 'Store',
      netPerQuintal: Math.round(decision.store.netPerQuintalMid),
      estimatedProfit: Math.round(decision.store.estimatedProfitMid),
      isWinner: decision.recommended === 'STORE',
    },
    {
      option: isHi ? 'दूसरी मंडी' : 'Other Mandi',
      netPerQuintal: Math.round(decision.anotherMandi.netPerQuintalMid),
      estimatedProfit: Math.round(decision.anotherMandi.estimatedProfitMid),
      isWinner: decision.recommended === 'SELL_AT_ANOTHER_MANDI',
    },
  ];

  const handleSaveScenario = () => {
    saveProfitScenario({
      crop: `${cropDef.crop} (${cropDef.hindi})`,
      acres: activeFarmer.totalAcres,
      totalCostINR: Math.round(
        seasonExpenses +
          (breakdown.commissionPerQuintal +
            breakdown.mandiFeePerQuintal +
            breakdown.shrinkagePerQuintal +
            breakdown.logisticsTotalPerQuintal) *
            quantityQuintals,
      ),
      expectedRevenueINR: Math.round(breakdown.grossValueTotal),
      netProfitINR: Math.round(breakdown.totalProfit),
      breakEvenPricePerQuintal: Math.round(breakdown.breakEvenMandiPricePerQuintal),
      roiPercent: Number(breakdown.roiPercent.toFixed(1)),
    });
  };

  const matchingAltMarkets = MANDI_PRICES.filter((m) => m.commodity === crop);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isHi ? 'शुद्ध प्राप्ति व निर्णय इंजन' : 'Flagship Net Realisation Engine'}
        title={isHi ? 'असली शुद्ध मुनाफ़ा और मंडी निर्णय इंजन' : 'Net Realisation & Sell-vs-Store Engine'}
        subtitle={
          isHi
            ? 'कमीशन, मंडी शुल्क, सूखने का नुकसान, भाड़ा, पल्लेदारी और खेती खर्च घटाने के बाद आपकी असल कमाई।'
            : 'See true rupee take-home after commission, mandi fees, shrinkage, freight, loading/unloading, and season cultivation costs.'
        }
        actions={
          <Button variant="amber" onClick={handleSaveScenario}>
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'हिसाब सहेजें' : 'Save Scenario'}</span>
          </Button>
        }
      />

      {/* DECISION ENGINE VERDICT HERO */}
      <section
        aria-label="Decision Engine Recommendation"
        className="glass-solid-frost rounded-[28px] border-2 border-[#08090B] bg-gradient-to-br from-[#D9E8E7]/85 via-white to-[#FAF8F3] p-6 sm:p-8"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-4 py-1 text-xs font-extrabold tracking-wide text-[#08090B] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isHi ? 'सुझाव:' : 'Recommended Action:'}{' '}
                {isHi ? decision.recommendedLabelHi : decision.recommendedLabelEn}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${
                  decision.confidence === 'High'
                    ? 'border-[#15803D]/30 bg-[#DCFCE7] text-[#166534]'
                    : decision.confidence === 'Medium'
                      ? 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]'
                      : 'border-[#C2410C]/30 bg-[#FFEDD5] text-[#9A3412]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {isHi ? 'भरोसा' : 'Confidence'}: {decision.confidence}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <div>
                <p className="text-xs font-bold text-[#08090B]/60 uppercase">
                  {isHi ? 'अनुमानित शुद्ध मुनाफ़ा' : 'Estimated Net Profit'}
                </p>
                <p
                  className={`font-display text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
                    decision.estimatedProfitMid >= 0 ? 'text-[#15803D]' : 'text-[#C2410C]'
                  }`}
                >
                  {formatINR(decision.estimatedProfitMid)}
                </p>
              </div>
              <div className="border-l border-[#08090B]/15 pl-4">
                <p className="text-xs font-bold text-[#08090B]/60 uppercase">
                  {isHi ? 'संभावित सीमा (Range)' : 'Expected Profit Range'}
                </p>
                <p className="text-sm font-extrabold text-[#08090B] tabular-nums sm:text-base">
                  {formatINR(decision.expectedProfitRange.low)} –{' '}
                  {formatINR(decision.expectedProfitRange.high)}
                </p>
                <p className="text-xs font-semibold text-[#3D4A40] tabular-nums">
                  ({formatINR(decision.expectedPerQuintalRange.low)}–
                  {formatINR(decision.expectedPerQuintalRange.high)} / qtl net)
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed font-medium text-[#08090B]">
              {isHi ? decision.explanationHi : decision.explanationEn}
            </p>
          </div>

          {/* Main Factors Affecting the Decision */}
          <div className="rounded-2xl border border-[#08090B]/12 bg-white/90 p-4 sm:p-5 lg:col-span-5">
            <h2 className="text-xs font-extrabold tracking-wider text-[#08090B]/70 uppercase">
              {isHi ? 'निर्णय के मुख्य कारण' : 'Main Factors Affecting This Decision'}
            </h2>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#08090B]/85">
              {decision.factors.map((factor) => (
                <li key={factor} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#163828]"
                    aria-hidden="true"
                  />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-start gap-1.5 border-t border-[#08090B]/10 pt-2.5 text-[11px] font-medium text-[#9A3412]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Deterministic scenario model — expected future/alternate prices are estimates, not
                guaranteed rates.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 4 Live Formula KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={isHi ? 'शुद्ध भाव प्रति क्विंटल' : 'Net Realisation / Qtl'}
          value={`${formatINR(breakdown.netPerQuintal, true)}`}
          subtext={`Gross ${formatINR(mandiPrice)} → Net after all mandi deductions`}
          icon={IndianRupee}
          tone="forest"
        />
        <StatCard
          label={isHi ? 'कुल शुद्ध प्राप्ति' : 'Total Net Realisation'}
          value={formatINR(breakdown.totalNetRealisation)}
          subtext={`${quantityQuintals} qtl × ${formatINR(breakdown.netPerQuintal)}/qtl`}
          icon={Calculator}
          tone="amber"
        />
        <StatCard
          label={isHi ? 'कुल शुद्ध मुनाफ़ा (Current)' : 'Current Mandi Profit'}
          value={formatINR(breakdown.totalProfit)}
          subtext={`After ${formatINR(seasonExpenses)} season cost • ROI ${breakdown.roiPercent.toFixed(1)}%`}
          icon={TrendingUp}
          tone={breakdown.totalProfit >= 0 ? 'emerald' : 'clay'}
        />
        <StatCard
          label={isHi ? 'ब्रेक-ईवन मंडी भाव' : 'Break-Even Mandi Rate'}
          value={`${formatINR(breakdown.breakEvenMandiPricePerQuintal)}/qtl`}
          subtext="Minimum rate needed to recover all costs"
          icon={Scale}
          tone="forest"
        />
      </div>

      {/* Transparent Formula Proof Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/45 px-4 py-3 text-xs text-[#08090B]">
        <div className="flex items-center gap-2 font-mono font-semibold">
          <Database className="h-4 w-4 shrink-0 text-[#163828]" aria-hidden="true" />
          <span>
            Net/qtl = {formatINR(mandiPrice)} × (1 − {commissionPct}% − {mandiFeePct}% −{' '}
            {shrinkagePct}%) − ₹{transportCost} − ₹{loadingCost + unloadingCost} − ₹
            {otherExpenses} ={' '}
            <strong className="text-[#163828]">{formatINR(breakdown.netPerQuintal, true)}</strong>
          </span>
        </div>
        <span className="font-semibold text-[#3D4A40]">
          Total Profit = ({formatINR(breakdown.netPerQuintal)} × {quantityQuintals}) −{' '}
          {formatINR(seasonExpenses)} = <strong>{formatINR(breakdown.totalProfit)}</strong>
        </span>
      </div>

      {/* Calculator Inputs + Deduction Waterfall Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-[24px] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#08090B]">
                {isHi ? '1. उपज और मंडी खर्च विवरण' : '1. Crop, Mandi Deductions & Logistics Inputs'}
              </h2>
              <p className="text-xs text-[#637166]">
                Every input updates Net Realisation &amp; Sell-vs-Store instantly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSeasonExpenses(diaryExpenseSum);
                showToast(`Synced ₹${diaryExpenseSum.toLocaleString('en-IN')} from Farm Diary`);
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#08090B]/20 bg-[#FAF8F3] px-3 py-1.5 text-xs font-bold text-[#08090B] hover:bg-[#CDF22B]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sync Diary Cost ({formatINR(diaryExpenseSum)})</span>
            </button>
          </div>

          <form ref={formRef} onSubmit={(e) => e.preventDefault()} noValidate className="space-y-4">
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="nr-crop" className="block text-xs font-bold text-[#08090B]/75 uppercase">
                  Crop / फसल
                </label>
                <select
                  id="nr-crop"
                  value={crop}
                  onChange={(e) => handleCropChange(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold"
                >
                  {MANDI_CROPS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.key} ({c.hindi})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="nr-qty" className="block text-xs font-bold text-[#08090B]/75 uppercase">
                  Quantity (Quintals)
                </label>
                <input
                  id="nr-qty"
                  type="number"
                  min={0.5}
                  max={5000}
                  step={0.5}
                  required
                  value={quantityQuintals}
                  onChange={(e) => setQuantityQuintals(Math.max(0.5, Number(e.target.value) || 0.5))}
                  className="fd-input mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="nr-price" className="block text-xs font-bold text-[#08090B]/75 uppercase">
                  Mandi Price (₹ / qtl)
                </label>
                <input
                  id="nr-price"
                  type="number"
                  min={100}
                  max={50000}
                  step={10}
                  required
                  value={mandiPrice}
                  onChange={(e) => setMandiPrice(Math.max(100, Number(e.target.value) || 100))}
                  className="fd-input mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold tabular-nums"
                />
              </div>
            </div>

            {/* Percentage Deductions */}
            <div className="grid gap-3.5 rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="nr-comm" className="block text-xs font-semibold text-[#3D4A40]">
                  Commission % (आढ़त)
                </label>
                <input
                  id="nr-comm"
                  type="number"
                  min={0}
                  max={15}
                  step={0.25}
                  value={commissionPct}
                  onChange={(e) =>
                    setCommissionPct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  -{formatINR(breakdown.commissionPerQuintal, true)}/qtl
                </p>
              </div>

              <div>
                <label htmlFor="nr-fee" className="block text-xs font-semibold text-[#3D4A40]">
                  Mandi Fee % (मंडी शुल्क)
                </label>
                <input
                  id="nr-fee"
                  type="number"
                  min={0}
                  max={10}
                  step={0.25}
                  value={mandiFeePct}
                  onChange={(e) =>
                    setMandiFeePct(Math.min(10, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  -{formatINR(breakdown.mandiFeePerQuintal, true)}/qtl
                </p>
              </div>

              <div>
                <label htmlFor="nr-shrink" className="block text-xs font-semibold text-[#3D4A40]">
                  Shrinkage % (सूख / छीजन)
                </label>
                <input
                  id="nr-shrink"
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={shrinkagePct}
                  onChange={(e) =>
                    setShrinkagePct(Math.min(25, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  -{formatINR(breakdown.shrinkagePerQuintal, true)}/qtl
                </p>
              </div>
            </div>

            {/* Per-Quintal Logistics & Season Cost */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="nr-transport" className="block text-xs font-semibold text-[#3D4A40]">
                  Transport (₹/qtl)
                </label>
                <input
                  id="nr-transport"
                  type="number"
                  min={0}
                  max={2000}
                  step={1}
                  value={transportCost}
                  onChange={(e) => setTransportCost(Math.max(0, Number(e.target.value) || 0))}
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  Total: {formatINR(transportCost * quantityQuintals)}
                </p>
              </div>

              <div>
                <label htmlFor="nr-load" className="block text-xs font-semibold text-[#3D4A40]">
                  Loading (₹/qtl)
                </label>
                <input
                  id="nr-load"
                  type="number"
                  min={0}
                  max={500}
                  step={1}
                  value={loadingCost}
                  onChange={(e) => setLoadingCost(Math.max(0, Number(e.target.value) || 0))}
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  Total: {formatINR(loadingCost * quantityQuintals)}
                </p>
              </div>

              <div>
                <label htmlFor="nr-unload" className="block text-xs font-semibold text-[#3D4A40]">
                  Unloading (₹/qtl)
                </label>
                <input
                  id="nr-unload"
                  type="number"
                  min={0}
                  max={500}
                  step={1}
                  value={unloadingCost}
                  onChange={(e) => setUnloadingCost(Math.max(0, Number(e.target.value) || 0))}
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  Total: {formatINR(unloadingCost * quantityQuintals)}
                </p>
              </div>

              <div>
                <label htmlFor="nr-other" className="block text-xs font-semibold text-[#3D4A40]">
                  Other Exp. (₹/qtl)
                </label>
                <input
                  id="nr-other"
                  type="number"
                  min={0}
                  max={1000}
                  step={1}
                  value={otherExpenses}
                  onChange={(e) => setOtherExpenses(Math.max(0, Number(e.target.value) || 0))}
                  className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm tabular-nums"
                />
                <p className="mt-0.5 text-[11px] text-[#637166]">
                  Total: {formatINR(otherExpenses * quantityQuintals)}
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="nr-season-cost" className="block text-xs font-bold text-[#08090B]/75 uppercase">
                Total Season Cultivation Expenses (कुल खेती खर्च ₹)
              </label>
              <input
                id="nr-season-cost"
                type="number"
                min={0}
                step={500}
                value={seasonExpenses}
                onChange={(e) => setSeasonExpenses(Math.max(0, Number(e.target.value) || 0))}
                className="fd-input mt-1 min-h-[46px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 text-base font-bold tabular-nums"
              />
            </div>
          </form>
        </Card>

        {/* Per-Quintal Waterfall & 3-Way Profit Charts */}
        <div className="space-y-6 lg:col-span-5">
          <Card className="rounded-[24px]">
            <h3 className="font-display text-base font-extrabold text-[#08090B]">
              {isHi ? 'प्रति क्विंटल कटौती विवरण' : 'Per-Quintal Deduction Waterfall'}
            </h3>
            <p className="mb-3 text-xs text-[#637166]">
              From Gross Mandi Rate ({formatINR(mandiPrice)}) down to True Net Realisation (
              {formatINR(breakdown.netPerQuintal)}/qtl).
            </p>
            <NetRealisationWaterfallChart data={waterfallData} height={210} />
          </Card>

          <Card className="rounded-[24px]">
            <h3 className="font-display text-base font-extrabold text-[#08090B]">
              {isHi ? 'तीनों विकल्पों का मुनाफ़ा तुलना' : '3-Way Profit Comparison'}
            </h3>
            <p className="mb-3 text-xs text-[#637166]">
              Highlighted bar shows the Decision Engine&apos;s top net profit path.
            </p>
            <ThreeWayComparisonChart data={comparisonChartData} height={210} />
          </Card>
        </div>
      </div>

      {/* SELL VS STORE VS ANOTHER MANDI COMPARISON */}
      <section aria-labelledby="sell-vs-store-heading" className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#08090B]/60 uppercase">
            {isHi ? 'बेचना बनाम भंडारण बनाम दूसरी मंडी' : '3-Option Decision Matrix'}
          </p>
          <h2 id="sell-vs-store-heading" className="font-display text-xl font-extrabold text-[#08090B]">
            {isHi
              ? '2. अभी बेचें vs स्टोर करें vs दूसरी मंडी की तुलना'
              : '2. Sell at Current Mandi vs Store vs Sell at Another Mandi'}
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Option 1: Sell at Current Mandi */}
          <Card
            className={`flex flex-col justify-between rounded-[24px] ${
              decision.recommended === 'SELL_NOW'
                ? 'border-2 border-[#08090B] bg-[#CDF22B]/20'
                : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#08090B] uppercase">
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Option 1 • {isHi ? decision.sellNow.titleHi : decision.sellNow.titleEn}
                </span>
                {decision.recommended === 'SELL_NOW' ? (
                  <Badge tone="emerald">Recommended</Badge>
                ) : null}
              </div>

              <p className="font-display mt-3 text-2xl font-extrabold text-[#08090B] tabular-nums">
                {formatINR(decision.sellNow.estimatedProfitMid)}
              </p>
              <p className="text-xs font-semibold text-[#3D4A40]">
                Est. Net Profit • Current Net Realisation:{' '}
                <strong>{formatINR(decision.sellNow.netPerQuintalMid)}/qtl</strong>
              </p>

              <div className="mt-4 space-y-2 rounded-2xl border border-[#08090B]/10 bg-white p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#637166]">Spot Net Realisation Total</span>
                  <strong className="tabular-nums">
                    {formatINR(decision.sellNow.totalNetRealisationMid)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#637166]">Expected Spot Band (±3%)</span>
                  <strong className="tabular-nums">
                    {formatINR(decision.sellNow.netPerQuintalLow)}–
                    {formatINR(decision.sellNow.netPerQuintalHigh)}/qtl
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#637166]">Storage &amp; Interest Cost</span>
                  <strong>₹0</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#637166]">Confidence Level</span>
                  <strong>{decision.sellNow.confidence}</strong>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#637166]">{decision.sellNow.subtitle}</p>
          </Card>

          {/* Option 2: Store Produce */}
          <Card
            className={`flex flex-col justify-between rounded-[24px] ${
              decision.recommended === 'STORE'
                ? 'border-2 border-[#08090B] bg-[#CDF22B]/20'
                : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#08090B] uppercase">
                  <Warehouse className="h-4 w-4" aria-hidden="true" />
                  Option 2 • {isHi ? decision.store.titleHi : decision.store.titleEn}
                </span>
                {decision.recommended === 'STORE' ? (
                  <Badge tone="emerald">Recommended</Badge>
                ) : (
                  <Badge tone={decision.store.confidence === 'Low' ? 'clay' : 'neutral'}>
                    {decision.store.confidence} Conf.
                  </Badge>
                )}
              </div>

              <p className="font-display mt-3 text-2xl font-extrabold text-[#08090B] tabular-nums">
                {formatINR(decision.store.estimatedProfitMid)}
              </p>
              <p className="text-xs font-semibold text-[#3D4A40]">
                Est. Future Net Realisation:{' '}
                <strong>{formatINR(decision.store.netPerQuintalMid)}/qtl</strong>
              </p>

              {/* Editable Store Parameters */}
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3 text-xs">
                <div>
                  <label htmlFor="st-months" className="block font-semibold text-[#637166]">
                    Months
                  </label>
                  <input
                    id="st-months"
                    type="number"
                    min={0.5}
                    max={12}
                    step={0.5}
                    value={monthsToStore}
                    onChange={(e) => setMonthsToStore(Math.max(0.5, Number(e.target.value) || 0.5))}
                    className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="st-rent" className="block font-semibold text-[#637166]">
                    Storage ₹/qtl/mo
                  </label>
                  <input
                    id="st-rent"
                    type="number"
                    min={0}
                    step={5}
                    value={storageCostPerMonth}
                    onChange={(e) => setStorageCostPerMonth(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="st-int" className="block font-semibold text-[#637166]">
                    Interest %/mo
                  </label>
                  <input
                    id="st-int"
                    type="number"
                    min={0}
                    max={5}
                    step={0.25}
                    value={interestRatePct}
                    onChange={(e) => setInterestRatePct(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="st-shrink" className="block font-semibold text-[#637166]">
                    Store Shrink %
                  </label>
                  <input
                    id="st-shrink"
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={extraStorageShrinkagePct}
                    onChange={(e) =>
                      setExtraStorageShrinkagePct(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="st-low" className="block font-semibold text-[#637166]">
                    Exp. Low ₹/qtl
                  </label>
                  <input
                    id="st-low"
                    type="number"
                    min={100}
                    step={25}
                    value={expectedFutureLow}
                    onChange={(e) => setExpectedFutureLow(Math.max(100, Number(e.target.value) || 100))}
                    className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="st-high" className="block font-semibold text-[#637166]">
                    Exp. High ₹/qtl
                  </label>
                  <input
                    id="st-high"
                    type="number"
                    min={100}
                    step={25}
                    value={expectedFutureHigh}
                    onChange={(e) =>
                      setExpectedFutureHigh(Math.max(100, Number(e.target.value) || 100))
                    }
                    className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="mt-3 space-y-1.5 rounded-2xl border border-[#08090B]/10 bg-white p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#637166]">Storage Cost Total</span>
                  <strong className="text-[#C2410C] tabular-nums">
                    -{formatINR(decision.store.storageCostTotal)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#637166]">Interest Cost Total</span>
                  <strong className="text-[#C2410C] tabular-nums">
                    -{formatINR(decision.store.interestCostTotal)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#637166]">Future Net Band</span>
                  <strong className="tabular-nums">
                    {formatINR(decision.store.netPerQuintalLow)}–
                    {formatINR(decision.store.netPerQuintalHigh)}/qtl
                  </strong>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#637166]">{decision.store.subtitle}</p>
          </Card>

          {/* Option 3: Sell at Another Mandi */}
          <Card
            className={`flex flex-col justify-between rounded-[24px] ${
              decision.recommended === 'SELL_AT_ANOTHER_MANDI'
                ? 'border-2 border-[#08090B] bg-[#CDF22B]/20'
                : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#08090B] uppercase">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  Option 3 • {isHi ? decision.anotherMandi.titleHi : decision.anotherMandi.titleEn}
                </span>
                {decision.recommended === 'SELL_AT_ANOTHER_MANDI' ? (
                  <Badge tone="emerald">Recommended</Badge>
                ) : (
                  <Badge tone="neutral">{decision.anotherMandi.confidence} Conf.</Badge>
                )}
              </div>

              <p className="font-display mt-3 text-2xl font-extrabold text-[#08090B] tabular-nums">
                {formatINR(decision.anotherMandi.estimatedProfitMid)}
              </p>
              <p className="text-xs font-semibold text-[#3D4A40]">
                Est. Net Realisation:{' '}
                <strong>{formatINR(decision.anotherMandi.netPerQuintalMid)}/qtl</strong>
              </p>

              {/* Editable Alternate Mandi Parameters */}
              <div className="mt-3 space-y-2 rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3 text-xs">
                {matchingAltMarkets.length > 0 ? (
                  <div>
                    <label htmlFor="alt-preset" className="block font-semibold text-[#637166]">
                      Sample Nearby Mandi Preset
                    </label>
                    <select
                      id="alt-preset"
                      value={altMandiName}
                      onChange={(e) => {
                        const found = matchingAltMarkets.find((m) => m.mandiName === e.target.value);
                        if (!found) return;
                        setAltMandiName(found.mandiName);
                        setAltMandiDistrict(found.district);
                        setAltMandiPrice(found.modalPricePerQuintal);
                      }}
                      className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold"
                    >
                      {matchingAltMarkets.map((m) => (
                        <option key={m.id} value={m.mandiName}>
                          {m.mandiName} ({m.district}) — {formatINR(m.modalPricePerQuintal)}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="alt-price" className="block font-semibold text-[#637166]">
                      Alt Mandi ₹/qtl
                    </label>
                    <input
                      id="alt-price"
                      type="number"
                      min={100}
                      step={25}
                      value={altMandiPrice}
                      onChange={(e) => setAltMandiPrice(Math.max(100, Number(e.target.value) || 100))}
                      className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="alt-freight" className="block font-semibold text-[#637166]">
                      Addl. Freight ₹/qtl
                    </label>
                    <input
                      id="alt-freight"
                      type="number"
                      min={0}
                      step={5}
                      value={additionalTransport}
                      onChange={(e) =>
                        setAdditionalTransport(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="mt-0.5 min-h-[36px] w-full rounded-lg border border-[#08090B]/20 bg-white px-2 font-bold tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 rounded-2xl border border-[#08090B]/10 bg-white p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#637166]">Additional Transport Total</span>
                  <strong className="text-[#C2410C] tabular-nums">
                    -{formatINR(decision.anotherMandi.additionalTransportTotal)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#637166]">Expected Net Band</span>
                  <strong className="tabular-nums">
                    {formatINR(decision.anotherMandi.netPerQuintalLow)}–
                    {formatINR(decision.anotherMandi.netPerQuintalHigh)}/qtl
                  </strong>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#637166]">{altMandiName}</p>
          </Card>
        </div>
      </section>

      {/* Saved Scenarios */}
      <Card className="rounded-[24px]">
        <h3 className="mb-3 font-display text-base font-extrabold text-[#08090B]">
          {isHi ? 'सहेजे गए मुनाफ़ा परिदृश्य' : 'Saved Net Realisation Scenarios (LocalStorage)'}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profitScenarios.map((sc) => (
            <div
              key={sc.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#08090B]">{sc.crop}</p>
                <p className="text-xs text-[#637166]">
                  Break-even: {formatINR(sc.breakEvenPricePerQuintal)}/qtl • {sc.savedAt}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-extrabold text-[#15803D] tabular-nums">
                  {formatINR(sc.netProfitINR)}
                </p>
                <Badge tone="emerald">ROI {sc.roiPercent}%</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
