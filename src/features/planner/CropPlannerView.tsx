import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Droplets,
  Info,
  Plus,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { INDIAN_STATES_DISTRICTS } from '@/data/indianStatesAndMandis';
import { SeasonName } from '@/data/types';
import { useFarmer } from '@/context/FarmerContext';
import {
  evaluateCropForSeason,
  PLANNER_CROPS_LIST,
  PlannerIrrigationType,
  PlannerSoilType,
} from '@/services/seasonPlannerEngine';
import { formatINR } from '@/utils/formatters';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';
import { CropIllustration } from '@/assets/CropIllustration';
import {
  CropRiskBreakdownChart,
  SeasonProfitComparisonChart,
} from '@/components/charts/FarmCharts';

const SOIL_TYPES: PlannerSoilType[] = [
  'Black Cotton (Regur)',
  'Alluvial Loam',
  'Red Laterite',
  'Sandy Loam',
];

const IRRIGATION_TYPES: PlannerIrrigationType[] = [
  'Drip + Borewell',
  'Canal + Tube Well',
  'Rainfed + Farm Pond',
  'Limited / Rainfed Only',
];

const SEASONS: SeasonName[] = ['Kharif', 'Rabi', 'Zaid'];

export const CropPlannerView: React.FC = () => {
  const { activeFarmer, tasks, togglePlannerTask, addPlannerTask } = useFarmer();
  const isHi = activeFarmer.language !== 'EN';

  const states = Object.keys(INDIAN_STATES_DISTRICTS);
  const initialState = states.includes(activeFarmer.state)
    ? activeFarmer.state
    : 'Madhya Pradesh';
  const initialDistricts = INDIAN_STATES_DISTRICTS[initialState] ?? ['Indore'];

  // 7 Season Planner Inputs
  const [stateName, setStateName] = useState<string>(initialState);
  const [district, setDistrict] = useState<string>(
    initialDistricts.includes(activeFarmer.district)
      ? activeFarmer.district
      : initialDistricts[0],
  );
  const [landSizeAcres, setLandSizeAcres] = useState<number>(activeFarmer.totalAcres || 5);
  const [soilType, setSoilType] = useState<PlannerSoilType>(
    activeFarmer.soilType ?? 'Black Cotton (Regur)',
  );
  const [irrigation, setIrrigation] = useState<PlannerIrrigationType>(
    activeFarmer.irrigationSource ?? 'Drip + Borewell',
  );
  const [season, setSeason] = useState<SeasonName>('Rabi');
  const [selectedCrops, setSelectedCrops] = useState<string[]>([
    'Wheat',
    'Gram',
    'Onion',
    'Tomato',
  ]);
  const [focusedCrop, setFocusedCrop] = useState<string>('Wheat');

  // Custom task input state
  const [newTitle, setNewTitle] = useState('');
  const [newCrop, setNewCrop] = useState('Wheat');
  const [newWindow, setNewWindow] = useState('Pre-Sowing');
  const [newDosage, setNewDosage] = useState('');

  const districtsForState = INDIAN_STATES_DISTRICTS[stateName] ?? ['Indore'];

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const list = INDIAN_STATES_DISTRICTS[nextState] ?? [];
    if (list.length > 0) setDistrict(list[0]);
  };

  const toggleAvailableCrop = (cropKey: string) => {
    setSelectedCrops((prev) => {
      if (prev.includes(cropKey)) {
        if (prev.length <= 1) return prev;
        const next = prev.filter((c) => c !== cropKey);
        if (focusedCrop === cropKey) setFocusedCrop(next[0]);
        return next;
      }
      return [...prev, cropKey];
    });
  };

  const evaluations = useMemo(
    () =>
      selectedCrops.map((cropKey) =>
        evaluateCropForSeason(cropKey, {
          state: stateName,
          district,
          landSizeAcres,
          soilType,
          irrigation,
          season,
          selectedCrops,
        }),
      ),
    [selectedCrops, stateName, district, landSizeAcres, soilType, irrigation, season],
  );

  // Rank crops by risk-adjusted suitability & net profit
  const rankedCrops = useMemo(() => {
    return [...evaluations].sort((a, b) => {
      const aScore =
        (a.seasonSuitability === 'Optimal' ? 100000 : a.seasonSuitability === 'Moderate' ? 30000 : -80000) +
        a.netProfitMidINR -
        a.riskScore * 1200;
      const bScore =
        (b.seasonSuitability === 'Optimal' ? 100000 : b.seasonSuitability === 'Moderate' ? 30000 : -80000) +
        b.netProfitMidINR -
        b.riskScore * 1200;
      return bScore - aScore;
    });
  }, [evaluations]);

  const topRecommended = rankedCrops[0] ?? evaluations[0];
  const safestOption =
    [...evaluations].sort((a, b) => a.riskScore - b.riskScore)[0] ?? evaluations[0];
  const activeInspection =
    evaluations.find((e) => e.crop === focusedCrop) ?? topRecommended ?? evaluations[0];

  const profitChartData = evaluations.map((ev) => ({
    crop: isHi ? ev.hindiName : ev.crop,
    cost: ev.estimatedCostTotal,
    profitMid: Math.max(0, ev.netProfitMidINR),
  }));

  const riskChartData = activeInspection.riskFactors.map((rf) => ({
    factor: isHi ? rf.labelHi : rf.labelEn,
    score: rf.score,
  }));

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addPlannerTask({
      crop: newCrop,
      season,
      stage: 'Season Planning',
      dayWindow: newWindow || 'Pre-Sowing',
      title: newTitle.trim(),
      details: `Planned for ${district}, ${stateName} (${landSizeAcres} acres).`,
      dosageOrAction: newDosage.trim() || 'Follow soil test recommendation',
      priority: 'High',
      completed: false,
    });
    setNewTitle('');
    setNewDosage('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isHi ? 'बुवाई-पूर्व फसल तुलना व जोखिम आकलन' : 'Pre-Sowing Crop & Risk Planner'}
        title={isHi ? 'सीज़न प्लानर — सही फसल चुनें' : 'Season Planner & Crop Risk Comparison'}
        subtitle={
          isHi
            ? 'राज्य, ज़िला, मिट्टी, सिंचाई और सीज़न के हिसाब से फसलों का खर्च, संभावित मुनाफ़ा और जोखिम स्कोर तुलना करें।'
            : 'Compare estimated costs, yield/profit bands, water fit, and 5-factor season risks before sowing.'
        }
      />

      {/* Simulated Forecast & Risk Disclosure */}
      <div
        role="note"
        className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/65 px-4 py-3 text-xs text-[#08090B]"
      >
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#163828]" aria-hidden="true" />
          <p>
            <strong>Demo Estimate Notice:</strong> Yield ranges, revenue projections, and 0–100
            risk scores are simulated prototype forecasts based on crop agronomy benchmarks—not
            guaranteed harvests or mandi payouts. Always confirm with your local Krishi Vigyan
            Kendra (KVK).
          </p>
        </div>
        <span className="rounded-full border border-[#08090B]/20 bg-white px-3 py-1 font-bold whitespace-nowrap">
          Simulated Demo Estimates
        </span>
      </div>

      {/* 7 Season Planner Inputs */}
      <Card className="rounded-[24px]">
        <h2 className="font-display mb-4 text-lg font-extrabold text-[#08090B]">
          {isHi ? '1. अपने खेत और सीज़न की जानकारी चुनें' : '1. Farm & Season Parameters'}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="pl-state" className="block text-xs font-bold text-[#08090B]/70 uppercase">
              State / राज्य
            </label>
            <select
              id="pl-state"
              value={stateName}
              onChange={(e) => handleStateChange(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pl-district" className="block text-xs font-bold text-[#08090B]/70 uppercase">
              District / ज़िला
            </label>
            <select
              id="pl-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
            >
              {districtsForState.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pl-acres" className="block text-xs font-bold text-[#08090B]/70 uppercase">
              Land Size (Acres / एकड़)
            </label>
            <input
              id="pl-acres"
              type="number"
              min={0.5}
              max={500}
              step={0.5}
              value={landSizeAcres}
              onChange={(e) => setLandSizeAcres(Math.max(0.5, Number(e.target.value) || 0.5))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="pl-soil" className="block text-xs font-bold text-[#08090B]/70 uppercase">
              Soil Type / मिट्टी
            </label>
            <select
              id="pl-soil"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value as PlannerSoilType)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pl-irrigation" className="block text-xs font-bold text-[#08090B]/70 uppercase">
              Irrigation Availability / सिंचाई
            </label>
            <select
              id="pl-irrigation"
              value={irrigation}
              onChange={(e) => setIrrigation(e.target.value as PlannerIrrigationType)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
            >
              {IRRIGATION_TYPES.map((ir) => (
                <option key={ir} value={ir}>
                  {ir}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold text-[#08090B]/70 uppercase">
              Season / सीज़न
            </span>
            <div className="mt-1 grid grid-cols-3 gap-1.5 rounded-xl border border-[#08090B]/15 bg-[#FAF8F3] p-1">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`min-h-[36px] cursor-pointer rounded-lg text-xs font-bold transition-colors ${
                    season === s
                      ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]'
                      : 'text-[#08090B]/70 hover:text-[#08090B]'
                  }`}
                >
                  {s === 'Kharif'
                    ? isHi
                      ? 'खरीफ'
                      : 'Kharif'
                    : s === 'Rabi'
                      ? isHi
                        ? 'रबी'
                        : 'Rabi'
                      : isHi
                        ? 'ज़ायद'
                        : 'Zaid'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Available Crops Multi-Select */}
        <fieldset className="mt-5 border-t border-[#08090B]/10 pt-4">
          <legend className="text-xs font-bold text-[#08090B]/70 uppercase">
            {isHi
              ? 'तुलना के लिए उपलब्ध फसलें चुनें (कम से कम 1 चुनें)'
              : 'Available Crops to Compare (Select 1 or more)'}
          </legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {PLANNER_CROPS_LIST.map((item) => {
              const checked = selectedCrops.includes(item.crop);
              return (
                <label
                  key={item.crop}
                  className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    checked
                      ? 'border-[#08090B] bg-[#D9E8E7] text-[#08090B]'
                      : 'border-[#08090B]/15 bg-white text-[#08090B]/70 hover:border-[#08090B]/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAvailableCrop(item.crop)}
                    className="h-4 w-4 accent-[#163828]"
                  />
                  <span>{isHi ? `${item.hindiName} (${item.crop})` : `${item.crop} (${item.hindiName})`}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </Card>

      {/* Season Planning Summary & Recommended Next Steps */}
      <section
        aria-label="Season Planning Summary"
        className="glass-solid-frost rounded-[28px] border-2 border-[#08090B] bg-gradient-to-br from-[#D9E8E7]/80 via-white to-[#FAF8F3] p-6"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-3.5 py-1 text-xs font-extrabold text-[#08090B]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {isHi ? 'सीज़न योजना सारांश' : 'Season Planning Summary'} • {season} ({district})
                </span>
                <Badge tone="neutral">Demo Forecast</Badge>
              </div>

              <h2 className="font-display mt-3 text-xl font-extrabold text-[#08090B] sm:text-2xl">
                {isHi
                  ? `शीर्ष अनुशंसित फसल: ${topRecommended.hindiName} (${topRecommended.crop})`
                  : `Top Balanced Choice: ${topRecommended.crop} (${topRecommended.hindiName})`}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#08090B]/80">
                For <strong>{landSizeAcres} acres</strong> in {district} ({soilType}, {irrigation}),{' '}
                <strong>{topRecommended.crop}</strong> offers an estimated net profit band of{' '}
                <strong>
                  {formatINR(topRecommended.netProfitRangeINR.low)} –{' '}
                  {formatINR(topRecommended.netProfitRangeINR.high)}
                </strong>{' '}
                with a <strong>{topRecommended.riskLevel} Risk</strong> score ({topRecommended.riskScore}/100).
                {safestOption.crop !== topRecommended.crop
                  ? ` For lower volatility, consider allocating 30% area to ${safestOption.crop} (${safestOption.riskScore}/100 risk).`
                  : ''}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                to="/profit"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#08090B] bg-[#08090B] px-4 py-2 text-xs font-bold text-[#CDF22B]"
              >
                <span>Open Net Realisation Engine</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/diary"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#08090B]/20 bg-white px-4 py-2 text-xs font-bold text-[#08090B]"
              >
                <span>Track Season Expenses</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#08090B]/12 bg-white/90 p-4 lg:col-span-5">
            <h3 className="text-xs font-extrabold tracking-wider text-[#08090B]/70 uppercase">
              {isHi ? 'अनुशंसित अगले कदम' : 'Recommended Next Steps'}
            </h3>
            <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#08090B]/85">
              <li>
                <strong>1. Soil &amp; Seed Prep:</strong> Treat certified {topRecommended.crop} seed
                with Trichoderma/Rhizobium before {season} sowing.
              </li>
              <li>
                <strong>2. Water Budgeting:</strong> {topRecommended.crop} needs{' '}
                {topRecommended.waterMmRange}; align pump/drip schedules ahead of critical stages.
              </li>
              <li>
                <strong>3. Capital Buffer:</strong> Reserve{' '}
                {formatINR(topRecommended.estimatedCostTotal)} working capital (or split acreage with{' '}
                {safestOption.crop}).
              </li>
              <li>
                <strong>4. Risk Hedge:</strong> Register for PMFBY crop insurance &amp; review{' '}
                {district} mandi trends before harvest.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* CROP COMPARISON CARDS */}
      <section aria-labelledby="crop-cards-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="crop-cards-heading" className="font-display text-lg font-extrabold text-[#08090B]">
              {isHi ? '2. फसल तुलना कार्ड (जोखिम देखने के लिए क्लिक करें)' : '2. Crop Comparison Cards (Click any card to inspect Risk Score)'}
            </h2>
          </div>
          <Badge tone="neutral">Demo Yield &amp; Risk Estimates</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rankedCrops.map((ev) => {
            const isFocused = ev.crop === activeInspection.crop;
            const riskTone =
              ev.riskLevel === 'Low' ? 'emerald' : ev.riskLevel === 'Medium' ? 'amber' : 'clay';
            const suitTone =
              ev.seasonSuitability === 'Optimal'
                ? 'emerald'
                : ev.seasonSuitability === 'Moderate'
                  ? 'amber'
                  : 'clay';

            return (
              <Card
                key={ev.crop}
                className={`flex flex-col justify-between rounded-[24px] transition-all ${
                  isFocused
                    ? 'border-2 border-[#08090B] ring-2 ring-[#CDF22B]'
                    : 'hover:border-[#08090B]/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setFocusedCrop(ev.crop)}
                  className="w-full cursor-pointer text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CropIllustration crop={ev.crop} className="h-12 w-12 shrink-0" />
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-[#08090B]">
                          {isHi ? `${ev.hindiName} (${ev.crop})` : `${ev.crop} (${ev.hindiName})`}
                        </h3>
                        <p className="text-xs font-medium text-[#637166]">
                          {ev.durationDays} days • Ideal: {ev.idealSeasons.join(', ')}
                        </p>
                      </div>
                    </div>
                    <Badge tone={suitTone}>{ev.seasonSuitability} Fit</Badge>
                  </div>

                  {/* Key Numbers Grid */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-[#FAF8F3] p-3 text-xs">
                    <div>
                      <span className="block text-[#637166]">Est. Cost ({landSizeAcres} ac)</span>
                      <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                        {formatINR(ev.estimatedCostTotal)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#637166]">Yield Range</span>
                      <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                        {ev.yieldRangeQtl.low}–{ev.yieldRangeQtl.high} qtl
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#637166]">Est. Revenue Range</span>
                      <strong className="text-xs font-bold text-[#3D4A40] tabular-nums">
                        {formatINR(ev.revenueRangeINR.low)}–{formatINR(ev.revenueRangeINR.high)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#637166]">Est. Net Profit</span>
                      <strong
                        className={`text-xs font-extrabold tabular-nums ${
                          ev.netProfitRangeINR.high >= 0 ? 'text-[#15803D]' : 'text-[#C2410C]'
                        }`}
                      >
                        {formatINR(ev.netProfitRangeINR.low)}–{formatINR(ev.netProfitRangeINR.high)}
                      </strong>
                    </div>
                  </div>

                  {/* Water & Risk Footer */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#3D4A40]">
                      <Droplets className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
                      Water: {ev.waterRequirement}
                    </span>
                    <Badge tone={riskTone}>
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      {ev.riskLevel} Risk ({ev.riskScore}/100)
                    </Badge>
                  </div>

                  {/* Risk Gauge Bar */}
                  <div className="mt-2.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3EFE4]">
                      <div
                        className={`h-full rounded-full ${
                          ev.riskLevel === 'Low'
                            ? 'bg-[#15803D]'
                            : ev.riskLevel === 'Medium'
                              ? 'bg-[#D97706]'
                              : 'bg-[#C2410C]'
                        }`}
                        style={{ width: `${ev.riskScore}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold text-[#637166]">
                      <span>Confidence: {ev.confidence}</span>
                      <span className="text-[#08090B]">
                        {isFocused ? 'Inspecting Risk ↓' : 'Inspect Risk →'}
                      </span>
                    </div>
                  </div>
                </button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* RISK ASSESSMENT DEEP DIVE + RECHARTS CHARTS */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Detailed Risk Breakdown for Focused Crop */}
        <Card className="rounded-[24px] lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#08090B]/60 uppercase">
                Transparent Demo Risk Assessment
              </p>
              <h3 className="font-display text-lg font-extrabold text-[#08090B]">
                {activeInspection.crop} ({activeInspection.hindiName}) — {activeInspection.riskScore}/100
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                tone={
                  activeInspection.riskLevel === 'Low'
                    ? 'emerald'
                    : activeInspection.riskLevel === 'Medium'
                      ? 'amber'
                      : 'clay'
                }
              >
                {activeInspection.riskLevel} Risk
              </Badge>
              <Badge tone="neutral">Conf: {activeInspection.confidence}</Badge>
            </div>
          </div>

          <CropRiskBreakdownChart data={riskChartData} height={215} />

          <div className="mt-4 space-y-2 border-t border-[#08090B]/10 pt-3">
            <p className="text-xs font-bold text-[#08090B]/70 uppercase">
              Reasons Behind This Risk Score (Demo Estimate)
            </p>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#3D4A40]">
              {activeInspection.riskFactors.map((rf) => (
                <li key={rf.key} className="flex items-start gap-2">
                  <AlertTriangle
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      rf.score <= 35
                        ? 'text-[#15803D]'
                        : rf.score <= 62
                          ? 'text-[#D97706]'
                          : 'text-[#C2410C]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <strong>
                      {isHi ? rf.labelHi : rf.labelEn} ({rf.score}/100):
                    </strong>{' '}
                    {rf.reason}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Cost vs Estimated Net Profit Comparison Chart */}
        <Card className="flex flex-col justify-between rounded-[24px] lg:col-span-6">
          <div>
            <p className="text-xs font-bold text-[#08090B]/60 uppercase">
              Financial Comparison Across Selected Crops
            </p>
            <h3 className="font-display mt-0.5 text-lg font-extrabold text-[#08090B]">
              Estimated Cost vs Net Profit ({landSizeAcres} Acres)
            </h3>
            <p className="mb-4 text-xs text-[#637166]">
              Simulated mid-point net profit after cultivation expenses for {season} season.
            </p>
            <SeasonProfitComparisonChart data={profitChartData} height={275} />
          </div>

          <p className="mt-4 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs text-[#637166]">
            High-return horticultural crops (Onion, Tomato, Garlic) require higher upfront working
            capital and carry higher price/perishability risk than MSP-supported Wheat or Gram.
          </p>
        </Card>
      </div>

      {/* SIDE-BY-SIDE COMPARISON TABLE */}
      <Card padding="none" className="overflow-hidden rounded-[24px]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E0CF] px-5 py-4">
          <div>
            <h3 id="planner-table-caption" className="font-display text-base font-extrabold text-[#08090B]">
              Side-by-Side Crop Comparison Matrix
            </h3>
            <p className="text-xs text-[#637166]">
              All figures are simulated demo estimates for {landSizeAcres} acres in {district}.
            </p>
          </div>
          <Badge tone="neutral">Demo Forecast</Badge>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="planner-table-caption"
          className="fd-table-wrapper p-3 sm:p-0"
        >
          <table className="fd-responsive-table fd-responsive-table--stackable text-sm">
            <caption className="sr-only">Side by side crop cost, yield, profit, water, suitability and risk table</caption>
            <thead className="bg-[#F3EFE4] text-left text-xs font-bold text-[#08090B]/75 uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5">Crop</th>
                <th scope="col" className="px-4 py-3.5">Est. Cost</th>
                <th scope="col" className="px-4 py-3.5">Yield Range</th>
                <th scope="col" className="px-4 py-3.5">Net Profit Range</th>
                <th scope="col" className="px-4 py-3.5">Water / Fit</th>
                <th scope="col" className="px-4 py-3.5">Risk Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE4]">
              {rankedCrops.map((ev) => (
                <tr
                  key={ev.crop}
                  onClick={() => setFocusedCrop(ev.crop)}
                  className={`cursor-pointer transition-colors ${
                    ev.crop === activeInspection.crop ? 'bg-[#D9E8E7]/50' : 'hover:bg-[#FAF8F3]'
                  }`}
                >
                  <th scope="row" className="px-5 py-3 font-bold text-[#08090B]">
                    {ev.crop} ({ev.hindiName})
                  </th>
                  <td data-label="Est. Cost" className="px-4 py-3 font-semibold tabular-nums">
                    {formatINR(ev.estimatedCostTotal)}
                  </td>
                  <td data-label="Yield Range" className="px-4 py-3 tabular-nums">
                    {ev.yieldRangeQtl.low}–{ev.yieldRangeQtl.high} qtl
                  </td>
                  <td data-label="Net Profit Range" className="px-4 py-3 font-bold text-[#15803D] tabular-nums">
                    {formatINR(ev.netProfitRangeINR.low)}–{formatINR(ev.netProfitRangeINR.high)}
                  </td>
                  <td data-label="Water / Fit" className="px-4 py-3 text-xs">
                    {ev.waterRequirement} • {ev.seasonSuitability}
                  </td>
                  <td data-label="Risk Score" className="px-4 py-3">
                    <Badge
                      tone={
                        ev.riskLevel === 'Low'
                          ? 'emerald'
                          : ev.riskLevel === 'Medium'
                            ? 'amber'
                            : 'clay'
                      }
                    >
                      {ev.riskLevel} ({ev.riskScore}/100)
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Actionable Field Checklist (Preserved LocalStorage Planner Tasks) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-[24px] lg:col-span-7">
          <h3 className="mb-3 font-display text-base font-extrabold text-[#08090B]">
            {isHi ? 'सीज़न कार्य सूची (Field Checklist)' : 'Season Field Checklist'}
          </h3>
          <ul className="space-y-2.5">
            {tasks.map((task) => (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => togglePlannerTask(task.id)}
                  className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[#08090B]/10 bg-[#FAF8F3] p-3 text-left hover:border-[#08090B]/40"
                >
                  {task.completed ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#637166]" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold ${
                          task.completed ? 'line-through text-[#637166]' : 'text-[#08090B]'
                        }`}
                      >
                        {task.title}
                      </span>
                      <Badge tone="neutral">
                        {task.crop} • {task.dayWindow}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#637166]">{task.dosageOrAction}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="rounded-[24px] lg:col-span-5">
          <h3 className="mb-3 font-display text-base font-extrabold text-[#08090B]">
            {isHi ? 'नया सीज़न कार्य जोड़ें' : 'Add Season Preparation Task'}
          </h3>
          <form onSubmit={handleAddTask} className="space-y-3">
            <div>
              <label htmlFor="pl-task-title" className="block text-xs font-semibold text-[#3D4A40]">
                Task Title
              </label>
              <input
                id="pl-task-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Soil sample test & basal DAP check"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pl-task-crop" className="block text-xs font-semibold text-[#3D4A40]">
                  Crop
                </label>
                <input
                  id="pl-task-crop"
                  type="text"
                  value={newCrop}
                  onChange={(e) => setNewCrop(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pl-task-win" className="block text-xs font-semibold text-[#3D4A40]">
                  Stage / Day
                </label>
                <input
                  id="pl-task-win"
                  type="text"
                  value={newWindow}
                  onChange={(e) => setNewWindow(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="pl-task-note" className="block text-xs font-semibold text-[#3D4A40]">
                Material / Action Note
              </label>
              <input
                id="pl-task-note"
                type="text"
                value={newDosage}
                onChange={(e) => setNewDosage(e.target.value)}
                placeholder="e.g. 50 kg DAP + 2 kg Zinc"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
              />
            </div>
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task to Season Plan</span>
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
