import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  CloudSun,
  Wallet,
  Calculator,
  CalendarRange,
  BookOpenText,
  ScanSearch,
  Warehouse,
  MessageSquareText,
  ArrowRight,
  CheckCircle2,
  Circle,
  Sparkles,
  Sprout,
  CalendarDays,
  SlidersHorizontal,
  IndianRupee,
  Plus,
} from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';
import { MANDI_PRICES } from '@/data/indianStatesAndMandis';
import { CROP_TEMPLATES } from '@/data/cropsAndPlannerData';
import { WEATHER_BY_DISTRICT } from '@/data/weatherForecastData';
import { buildDailyDecisionBrief } from '@/services/decisionEngine';
import { formatDeltaPercent, formatINR } from '@/utils/formatters';
import { Badge, Card } from '@/components/ui/Primitives';
import { MandiPriceTrendChart } from '@/components/charts/FarmCharts';

const CROP_HINDI_NAMES: Record<string, string> = {
  Onion: 'प्याज',
  Wheat: 'गेहूँ',
  Tomato: 'टमाटर',
  Soybean: 'सोयाबीन',
  'Basmati Paddy': 'बासमती धान',
  'Dry Chilli': 'सूखी मिर्च',
  Cotton: 'कपास',
  Chickpea: 'चना',
};

const HEALTH_HINDI: Record<string, string> = {
  Healthy: 'स्वस्थ',
  Watch: 'निगरानी',
  'Action Needed': 'तुरंत ध्यान दें',
};

const ALL_SEVEN_TOOLS = [
  {
    to: '/prices',
    hiTitle: 'मंडी भाव व तुलना',
    enTitle: 'Mandi Prices',
    hiDesc: 'ताज़ा मंडी रेट, MSP और भाड़ा घटाकर शुद्ध आय',
    enDesc: 'Live APMC rates, MSP & freight-adjusted net rate',
    icon: TrendingUp,
  },
  {
    to: '/profit',
    hiTitle: 'शुद्ध मुनाफ़ा कैलकुलेटर',
    enTitle: 'Net Profit Calculator',
    hiDesc: 'बीज, खाद, मज़दूरी व ब्रेक-ईवन भाव निकालें',
    enDesc: 'Model input cost, ROI & break-even ₹/quintal',
    icon: Calculator,
  },
  {
    to: '/planner',
    hiTitle: 'सीज़न प्लानर',
    enTitle: 'Season Planner',
    hiDesc: 'खरीफ-रबी सिंचाई व खाद के चरण-वार कार्य',
    enDesc: 'Stage-wise irrigation, fertigation & spray tasks',
    icon: CalendarRange,
  },
  {
    to: '/diary',
    hiTitle: 'खर्चा व आमदनी डायरी',
    enTitle: 'Expense Diary',
    hiDesc: 'हर स्प्रे, मज़दूरी और मंडी बिक्री का हिसाब',
    enDesc: 'Record field expenses and harvest sales in ₹',
    icon: BookOpenText,
  },
  {
    to: '/disease',
    hiTitle: 'फसल रोग व मौसम देखभाल',
    enTitle: 'Crop & Weather Care',
    hiDesc: 'पत्ती रोग पहचान और सुरक्षित स्प्रे समय',
    enDesc: 'Leaf disease check & wind-safe spray hours',
    icon: ScanSearch,
  },
  {
    to: '/warehouse',
    hiTitle: 'गोदाम व भंडारण',
    enTitle: 'Warehouse Directory',
    hiDesc: 'अनाज नमी %, स्टॉक और e-NWR गिरवी स्थिति',
    enDesc: 'Monitor stored lots, moisture % & e-NWR pledge',
    icon: Warehouse,
  },
  {
    to: '/chat',
    hiTitle: 'आवाज़ व टेक्स्ट AI सहायक',
    enTitle: 'Voice & Text Assistant',
    hiDesc: 'हिन्दी या अंग्रेज़ी में अपनी खेती के सवाल पूछें',
    enDesc: 'Ask Hindi or English farm decision questions',
    icon: MessageSquareText,
  },
];

export const DashboardOverview: React.FC = () => {
  const navigate = useNavigate();
  const {
    activeFarmer,
    plots,
    diary,
    tasks,
    warehouseLots,
    selectedDistrict,
    togglePlannerTask,
    sendChatMessage,
  } = useFarmer();

  const [quickPrompt, setQuickPrompt] = useState('');
  const isHi = activeFarmer.language !== 'EN';

  const todayFormatted = new Intl.DateTimeFormat(isHi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const weather = WEATHER_BY_DISTRICT[selectedDistrict] ?? WEATHER_BY_DISTRICT.Nashik;
  const brief = buildDailyDecisionBrief({
    farmer: activeFarmer,
    mandis: MANDI_PRICES,
    weather,
    tasks,
    lots: warehouseLots,
  });

  // Match mandi to primary crop or selected district
  const primaryCrop = activeFarmer.primaryCrops[0] ?? 'Onion';
  const spotlightMandi =
    MANDI_PRICES.find(
      (m) =>
        m.commodity.toLowerCase().includes(primaryCrop.toLowerCase()) &&
        m.district.toLowerCase() === selectedDistrict.toLowerCase(),
    ) ??
    MANDI_PRICES.find((m) => m.district.toLowerCase() === selectedDistrict.toLowerCase()) ??
    MANDI_PRICES.find((m) => m.commodity.toLowerCase().includes(primaryCrop.toLowerCase())) ??
    MANDI_PRICES[0];

  const seasonExpenses = diary
    .filter((d) => d.flow === 'expense')
    .reduce((sum, d) => sum + d.amountINR, 0);

  const seasonIncome = diary
    .filter((d) => d.flow === 'income')
    .reduce((sum, d) => sum + d.amountINR, 0);

  // Estimate net profit matching spotlightMandi's commodity so yield & price stay aligned
  const matchedTemplate =
    CROP_TEMPLATES.find((c) =>
      c.name.toLowerCase().includes(spotlightMandi.commodity.toLowerCase()),
    ) ?? CROP_TEMPLATES[0];

  const estRevenue = Math.round(
    matchedTemplate.typicalYieldQuintalsPerAcre *
      activeFarmer.totalAcres *
      spotlightMandi.modalPricePerQuintal,
  );
  const estBenchmarkCost = Math.round(
    (matchedTemplate.seedCostPerAcre +
      matchedTemplate.fertilizerCostPerAcre +
      matchedTemplate.pesticideCostPerAcre +
      matchedTemplate.laborCostPerAcre +
      matchedTemplate.irrigationCostPerAcre +
      matchedTemplate.harvestTransportPerAcre) *
      activeFarmer.totalAcres,
  );
  const estimatedNetProfit = estRevenue - Math.max(seasonExpenses, estBenchmarkCost);

  const sellingBadgeText =
    spotlightMandi.signal === 'SELL_NOW'
      ? isHi
        ? 'अभी बेचें (Sell Now)'
        : 'Sell Now'
      : spotlightMandi.signal === 'SPLIT_SELL'
        ? isHi
          ? '40% अभी बेचें (Split Sell)'
          : 'Split Sell 40%'
        : isHi
          ? '7–10 दिन रोकें (Hold)'
          : 'Hold 7–10 Days';

  const firstName = activeFarmer.name.split(' ')[0];
  const displayCommodity = isHi
    ? CROP_HINDI_NAMES[spotlightMandi.commodity] ?? spotlightMandi.commodity
    : spotlightMandi.commodity;

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    sendChatMessage(quickPrompt);
    navigate('/chat');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header & Today's Date */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#08090B]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#08090B]/65">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9E8E7] px-3 py-1 text-[#08090B]">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {todayFormatted}
            </span>
            <span>
              {activeFarmer.village}, {activeFarmer.district} ({activeFarmer.state})
            </span>
          </div>

          <h1 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[#08090B] sm:text-3xl">
            {isHi ? `नमस्ते, ${firstName} जी` : `Welcome, ${firstName} ji`}
            <span
              className="ml-2 inline-block h-2.5 w-2.5 rounded-full bg-[#CDF22B]"
              aria-hidden="true"
            />
          </h1>
          <p className="mt-1 text-sm text-[#08090B]/72">
            {isHi
              ? 'आज की मंडी कीमत, मौसम, खर्चा और फसल बिक्री सलाह एक नज़र में।'
              : 'Your daily mandi rate, spray weather, season expenses, and selling recommendation.'}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/diary"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-4 py-2 text-xs font-bold text-[#08090B] transition-transform hover:-translate-y-0.5 sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'खर्चा लिखें' : 'Add Expense'}</span>
          </Link>
          <Link
            to="/prices"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#08090B]/20 bg-white px-4 py-2 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]/60 sm:text-sm"
          >
            <span>{isHi ? 'मंडी भाव' : 'Mandi Prices'}</span>
          </Link>
          <Link
            to="/disease"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#08090B]/20 bg-white px-4 py-2 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]/60 sm:text-sm"
          >
            <span>{isHi ? 'पत्ती जांच' : 'Crop Scan'}</span>
          </Link>
        </div>
      </div>

      {/* Selling Recommendation Card */}
      <div className="glass-solid-frost rounded-[28px] border-[#08090B]/15 bg-gradient-to-br from-[#D9E8E7]/85 via-white to-[#FAF8F3] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-3.5 py-1 text-xs font-extrabold text-[#08090B]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isHi ? 'आज की बिक्री सलाह' : "Today's Selling Recommendation"}: {sellingBadgeText}
              </span>
              <span className="text-xs font-bold text-[#08090B]/70">
                {spotlightMandi.mandiName} • {displayCommodity}
              </span>
            </div>

            <h2 className="font-display mt-3 text-xl font-extrabold text-[#08090B] sm:text-2xl">
              {displayCommodity} {isHi ? 'का शुद्ध अनुमानित भाव:' : 'estimated net realization:'}{' '}
              <span className="tabular-nums">
                {formatINR(spotlightMandi.modalPricePerQuintal - spotlightMandi.transportPerQuintal)}
                /{isHi ? 'क्विंटल' : 'qtl'}
              </span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#08090B]/80">
              {spotlightMandi.signalReason}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
            <Link
              to="/prices"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#08090B] px-5 py-2.5 text-sm font-bold text-[#CDF22B] hover:opacity-90"
            >
              <span>{isHi ? 'मंडी तुलना देखें' : 'Compare Mandis'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/weather"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#08090B]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#08090B] hover:bg-[#FAF8F3]"
            >
              <CloudSun className="h-4 w-4" aria-hidden="true" />
              <span>
                {isHi ? 'स्प्रे समय:' : 'Spray:'} {brief.bestSprayWindow.split('(')[0].trim()}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Core Farmer Metrics: Mandi Price, Weather Summary, Season Expenses, Estimated Net Profit */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/prices" className="group block">
          <Card className="h-full rounded-[22px] transition-colors group-hover:border-[#08090B]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#08090B]/65 uppercase">
                {isHi ? 'आज का मंडी भाव' : "Today's Mandi Price"}
              </p>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
                <TrendingUp className="h-4 w-4 text-[#08090B]" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[#08090B] tabular-nums">
              {formatINR(spotlightMandi.modalPricePerQuintal)}
              <span className="text-sm font-semibold text-[#08090B]/65">/qtl</span>
            </p>
            <p className="mt-1 text-xs font-semibold text-[#15803D]">
              {displayCommodity} • {formatDeltaPercent(spotlightMandi.change7dPercent)} (7d)
            </p>
          </Card>
        </Link>

        <Link to="/weather" className="group block">
          <Card className="h-full rounded-[22px] transition-colors group-hover:border-[#08090B]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#08090B]/65 uppercase">
                {isHi ? 'मौसम सारांश' : 'Weather Summary'}
              </p>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
                <CloudSun className="h-4 w-4 text-[#08090B]" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[#08090B] tabular-nums">
              {weather.currentTempC}°C{' '}
              <span className="text-sm font-semibold text-[#08090B]/65">
                • {weather.humidityPercent}% {isHi ? 'नमी' : 'RH'}
              </span>
            </p>
            <p className="mt-1 text-xs font-semibold text-[#08090B]/75">
              {isHi ? 'हवा' : 'Wind'} {weather.windKmh} km/h • {weather.district}
            </p>
          </Card>
        </Link>

        <Link to="/diary" className="group block">
          <Card className="h-full rounded-[22px] transition-colors group-hover:border-[#08090B]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#08090B]/65 uppercase">
                {isHi ? 'कुल सीज़न खर्च' : 'Total Season Expenses'}
              </p>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
                <Wallet className="h-4 w-4 text-[#08090B]" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[#08090B] tabular-nums">
              {formatINR(seasonExpenses)}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#08090B]/75">
              {isHi ? 'दर्ज बिक्री:' : 'Sales logged:'} {formatINR(seasonIncome)}
            </p>
          </Card>
        </Link>

        <Link to="/profit" className="group block">
          <Card className="h-full rounded-[22px] transition-colors group-hover:border-[#08090B]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#08090B]/65 uppercase">
                {isHi ? 'अनुमानित शुद्ध मुनाफ़ा' : 'Estimated Net Profit'}
              </p>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B]">
                <IndianRupee className="h-4 w-4 text-[#08090B]" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[#15803D] tabular-nums">
              {formatINR(estimatedNetProfit)}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#08090B]/75">
              {activeFarmer.totalAcres} {isHi ? 'एकड़ अनुमान' : 'acres projection'}
            </p>
          </Card>
        </Link>
      </div>

      {/* Primary Crop Information & Quick AI Question */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-[24px] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#08090B]/60 uppercase">
                {isHi ? 'मुख्य फसल व खेत जानकारी' : 'Primary Crop Information'}
              </p>
              <h3 className="font-display text-lg font-extrabold text-[#08090B]">
                {activeFarmer.totalAcres} {isHi ? 'एकड़' : 'Acres'} •{' '}
                {activeFarmer.farmingType ?? 'Irrigated (सिंचित)'}
              </h3>
            </div>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#08090B]/15 bg-[#FAF8F3] px-3 py-1.5 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'फसल / भूमि बदलें' : 'Update Farm Info'}</span>
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {plots.map((plot) => (
              <div
                key={plot.id}
                className="rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Sprout className="h-4 w-4 text-[#163828]" aria-hidden="true" />
                  <Badge tone={plot.healthStatus === 'Healthy' ? 'emerald' : 'amber'}>
                    {isHi ? HEALTH_HINDI[plot.healthStatus] ?? plot.healthStatus : plot.healthStatus}
                  </Badge>
                </div>
                <p className="mt-2 text-sm font-extrabold text-[#08090B]">
                  {isHi ? CROP_HINDI_NAMES[plot.crop] ?? plot.crop : plot.crop}
                </p>
                <p className="text-xs font-medium text-[#08090B]/70">{plot.name}</p>
                <p className="mt-2 text-xs text-[#08090B]/60">{plot.stage}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick AI Question + Upcoming Tasks */}
        <Card className="rounded-[24px] lg:col-span-5">
          <p className="text-xs font-bold text-[#08090B]/60 uppercase">
            {isHi ? 'AI सहायक से तुरंत पूछें' : 'Quick AI Decision Prompt'}
          </p>
          <form onSubmit={handleQuickAsk} className="mt-2 flex gap-2">
            <label htmlFor="dash-ai-input" className="sr-only">
              Ask AI Assistant
            </label>
            <input
              id="dash-ai-input"
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder={
                isHi
                  ? 'जैसे: आज प्याज बेचूँ या 10 दिन रुकूँ?'
                  : 'e.g. Sell wheat now or hold?'
              }
              className="min-h-[44px] flex-1 rounded-full border border-[#08090B]/20 bg-[#FAF8F3] px-4 text-sm"
            />
            <button
              type="submit"
              className="min-h-[44px] shrink-0 cursor-pointer rounded-full border border-[#08090B] bg-[#CDF22B] px-4 text-xs font-bold text-[#08090B]"
            >
              {isHi ? 'पूछें' : 'Ask'}
            </button>
          </form>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold text-[#08090B]/60 uppercase">
                {isHi ? 'आगामी खेती कार्य' : 'Pending Field Tasks'}
              </p>
              <Link to="/planner" className="text-xs font-bold text-[#08090B] underline">
                {isHi ? 'सभी देखें' : 'View all'}
              </Link>
            </div>
            <ul className="space-y-2">
              {tasks.slice(0, 3).map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() => togglePlannerTask(task.id)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#08090B]/10 bg-[#FAF8F3] px-3 py-2 text-left text-xs hover:border-[#08090B]/40"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[#08090B]/45" aria-hidden="true" />
                    )}
                    <span
                      className={`flex-1 font-semibold ${
                        task.completed ? 'line-through text-[#08090B]/45' : 'text-[#08090B]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold">
                      {task.crop}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {/* All Seven Tools Feature Navigation */}
      <section aria-labelledby="seven-tools-heading">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#08090B]/60 uppercase">
              {isHi ? 'सभी 7 किसान टूल' : 'All Seven Farmer Tools'}
            </p>
            <h2 id="seven-tools-heading" className="font-display text-xl font-extrabold text-[#08090B]">
              {isHi ? 'एक क्लिक में हर सुविधा खोलें' : 'Navigate all decision tools'}
            </h2>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ALL_SEVEN_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const cardTitle = isHi ? tool.hiTitle : tool.enTitle;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                aria-label={cardTitle}
                className="glass-solid-frost group flex flex-col justify-between rounded-[22px] p-4 transition-all hover:-translate-y-0.5 hover:border-[#08090B]/40"
              >
                <div className="flex items-start justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]/85 text-[#08090B] group-hover:bg-[#CDF22B]">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-[#08090B]/35 transition-transform group-hover:translate-x-0.5 group-hover:text-[#08090B]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <h3 className="font-display text-sm font-extrabold text-[#08090B]">
                    {cardTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#08090B]/70">
                    {isHi ? tool.hiDesc : tool.enDesc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7-Day Mandi Trend Chart */}
      <Card className="rounded-[24px]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#08090B]/60 uppercase">
              {isHi ? '7-दिन मंडी भाव रुझान' : '7-Day Mandi Price Trend'}
            </p>
            <h3 className="font-display text-lg font-extrabold text-[#08090B]">
              {displayCommodity} — {spotlightMandi.mandiName}
            </h3>
          </div>
          <Link to="/prices" className="text-xs font-bold text-[#08090B] underline">
            {isHi ? 'विस्तृत चार्ट देखें →' : 'Full Mandi Board →'}
          </Link>
        </div>
        <MandiPriceTrendChart data={spotlightMandi.trend7d} height={220} />
      </Card>
    </div>
  );
};
