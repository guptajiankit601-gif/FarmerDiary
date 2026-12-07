import React, { useMemo, useState } from 'react';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Truck,
  ShieldCheck,
  Database,
  MapPin,
  Clock,
  RotateCcw,
  LayoutGrid,
  TableProperties,
} from 'lucide-react';
import { MANDI_CROPS, MANDI_PRICES } from '@/data/indianStatesAndMandis';
import { MandiPriceRecord } from '@/data/types';
import { useFarmer } from '@/context/FarmerContext';
import { formatDeltaPercent, formatINR, formatShortDate } from '@/utils/formatters';
import { Badge, Card, PageHeader } from '@/components/ui/Primitives';
import { MandiSixMonthLineChart } from '@/components/charts/FarmCharts';

const NEARBY_MP_DISTRICTS = ['Bhopal', 'Sehore', 'Indore', 'Ujjain'];

export const MandiBoard: React.FC = () => {
  const { activeFarmer } = useFarmer();
  const isHi = activeFarmer.language !== 'EN';

  const [searchQuery, setSearchQuery] = useState('');
  const [cropFilter, setCropFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [mandiFilter, setMandiFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('All');
  const [lotQuintals, setLotQuintals] = useState<number>(25);
  const [selectedMandiId, setSelectedMandiId] = useState<string>(MANDI_PRICES[0].id);
  const [showMinMax, setShowMinMax] = useState<boolean>(true);
  const [showMsp, setShowMsp] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'both' | 'cards' | 'table'>('both');

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(MANDI_PRICES.map((m) => m.district)))],
    [],
  );

  const mandisList = useMemo(
    () => ['All', ...Array.from(new Set(MANDI_PRICES.map((m) => m.mandiName)))],
    [],
  );

  const datesList = useMemo(
    () => ['All', ...Array.from(new Set(MANDI_PRICES.map((m) => m.date))).sort().reverse()],
    [],
  );

  const filteredMandis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MANDI_PRICES.filter((m) => {
      if (cropFilter !== 'All' && m.commodity !== cropFilter) return false;
      if (districtFilter !== 'All' && m.district !== districtFilter) return false;
      if (mandiFilter !== 'All' && m.mandiName !== mandiFilter) return false;
      if (dateFilter !== 'All' && m.date !== dateFilter) return false;
      if (!q) return true;
      return (
        m.commodity.toLowerCase().includes(q) ||
        m.hindiCommodity.toLowerCase().includes(q) ||
        m.mandiName.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.variety.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, cropFilter, districtFilter, mandiFilter, dateFilter]);

  const selectedMandi: MandiPriceRecord =
    filteredMandis.find((m) => m.id === selectedMandiId) ??
    filteredMandis[0] ??
    MANDI_PRICES[0];

  const nearbyMarkets = useMemo(() => {
    return NEARBY_MP_DISTRICTS.map((dist) => {
      const matches = MANDI_PRICES.filter(
        (m) =>
          m.district === dist &&
          (cropFilter === 'All' || m.commodity === cropFilter),
      );
      return (
        matches[0] ?? MANDI_PRICES.find((m) => m.district === dist) ?? MANDI_PRICES[0]
      );
    });
  }, [cropFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setCropFilter('All');
    setDistrictFilter('All');
    setMandiFilter('All');
    setDateFilter('All');
  };

  const netPerQuintal = selectedMandi.modalPricePerQuintal - selectedMandi.transportPerQuintal;
  const estimatedNetTotal = netPerQuintal * lotQuintals;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isHi ? 'मंडी भाव एवं बाज़ार रुझान' : 'APMC Market Intelligence'}
        title={isHi ? 'मंडी भाव तुलना व 6-माह रुझान' : 'Mandi Prices & Market Trends'}
        subtitle={
          isHi
            ? 'गेहूँ, सोयाबीन, चना, प्याज, आलू, टमाटर और लहसुन के मंडी भाव, भाड़ा और 6 महीने का रुझान देखें।'
            : 'Compare nearby APMC mandi prices, min/max/modal bands, freight costs, and 6-month trends across 7 key Indian crops.'
        }
      />

      {/* Honest Data Source Disclosure Banner */}
      <div
        role="note"
        className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/65 px-4 py-3.5 text-xs text-[#08090B]"
      >
        <div className="flex items-start gap-2.5">
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#163828]" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {isHi
                ? 'डेटा स्रोत: नमूना डेमो डेटासेट (Sample Demo Data — लाइव सरकारी मंडी फ़ीड नहीं)'
                : 'Source: Centralized Deterministic Sample Data (Not a Live Government APMC Feed)'}
            </p>
            <p className="mt-0.5 text-[#08090B]/75">
              {isHi
                ? 'यहाँ दिखाए गए भाव प्रोटोटाइप तुलना के लिए हैं। उपज बेचने से पहले अपनी नजदीकी मंडी या e-NAM पर ताज़ा नीलामी दर की पुष्टि ज़रूर करें।'
                : 'Rates shown below are simulated prototype benchmarks for decision comparison. Always confirm live auction rates at your local APMC mandi before dispatching produce.'}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#08090B]/20 bg-white px-3 py-1 font-bold">
          Sample Data • Dec 2026
        </span>
      </div>

      {/* Search & Filter Controls */}
      <Card padding="md" className="rounded-[24px]">
        <search>
          <div className="space-y-4">
            {/* Quick Crop Pills for all 7 crops */}
            <div>
              <p className="mb-2 text-xs font-bold text-[#08090B]/65 uppercase">
                {isHi ? 'फसल चुनें (7 प्रमुख फसलें)' : 'Filter by Crop (7 Core Crops)'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCropFilter('All')}
                  className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 text-xs font-bold transition-colors ${
                    cropFilter === 'All'
                      ? 'border-[#08090B] bg-[#CDF22B] text-[#08090B]'
                      : 'border-[#08090B]/15 bg-[#FAF8F3] text-[#08090B]/80 hover:border-[#08090B]'
                  }`}
                >
                  {isHi ? 'सभी फसलें (All)' : 'All Crops'}
                </button>
                {MANDI_CROPS.map((crop) => {
                  const active = cropFilter === crop.key;
                  return (
                    <button
                      key={crop.key}
                      type="button"
                      onClick={() => setCropFilter(crop.key)}
                      className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#08090B] bg-[#CDF22B] text-[#08090B]'
                          : 'border-[#08090B]/15 bg-[#FAF8F3] text-[#08090B]/80 hover:border-[#08090B]'
                      }`}
                    >
                      {isHi ? `${crop.hindi} (${crop.key})` : `${crop.key} (${crop.hindi})`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search Input + District / Mandi / Date / Lot Size */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label htmlFor="mandi-search" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'फसल या मंडी खोजें' : 'Search Crop / Mandi'}
                </label>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#637166]"
                    aria-hidden="true"
                  />
                  <input
                    id="mandi-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isHi ? 'जैसे: गेहूँ, भोपाल, सीहोर...' : 'e.g. Wheat, Sehore, Garlic...'}
                    className="min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white pr-3 pl-9 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="mandi-district" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'ज़िला / District' : 'District'}
                </label>
                <select
                  id="mandi-district"
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? (isHi ? 'सभी ज़िले' : 'All Districts') : d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mandi-name-filter" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'मंडी / Mandi' : 'Mandi'}
                </label>
                <select
                  id="mandi-name-filter"
                  value={mandiFilter}
                  onChange={(e) => setMandiFilter(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  {mandisList.map((m) => (
                    <option key={m} value={m}>
                      {m === 'All' ? (isHi ? 'सभी मंडियाँ' : 'All Mandis') : m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mandi-date-filter" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'तारीख़ / Date' : 'Date'}
                </label>
                <select
                  id="mandi-date-filter"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  {datesList.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt === 'All' ? (isHi ? 'सभी तारीख़ें' : 'All Dates') : formatShortDate(dt)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mandi-lot-qty" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'मात्रा (क्विंटल)' : 'Lot Size (Qtl)'}
                </label>
                <input
                  id="mandi-lot-qty"
                  type="number"
                  min={1}
                  max={1000}
                  value={lotQuintals}
                  onChange={(e) => setLotQuintals(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#08090B]/10 pt-3">
              <p className="text-xs font-semibold text-[#08090B]/70">
                {isHi
                  ? `${filteredMandis.length} मंडी रिकॉर्ड मिले`
                  : `Showing ${filteredMandis.length} mandi records`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#08090B]/15 bg-white px-3 text-xs font-bold text-[#08090B] hover:bg-[#FAF8F3]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'फ़िल्टर रीसेट' : 'Reset Filters'}</span>
                </button>
              </div>
            </div>
          </div>
        </search>
      </Card>

      {/* 6-Month Trend Chart + Selected Mandi Verdict */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-[24px] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">Sample Demo Trend (6 Months)</Badge>
                <span className="text-xs font-semibold text-[#637166]">
                  {selectedMandi.district}, {selectedMandi.state}
                </span>
              </div>
              <h2 className="font-display mt-1.5 text-xl font-extrabold text-[#08090B]">
                {isHi
                  ? `${selectedMandi.hindiCommodity} (${selectedMandi.commodity}) — ${selectedMandi.mandiName}`
                  : `${selectedMandi.commodity} (${selectedMandi.hindiCommodity}) — ${selectedMandi.mandiName}`}
              </h2>
              <p className="text-xs text-[#637166]">
                {selectedMandi.variety} • Updated {selectedMandi.updatedAt}
              </p>
            </div>

            <div className="text-right">
              <p className="font-display text-2xl font-extrabold text-[#08090B] tabular-nums">
                {formatINR(selectedMandi.modalPricePerQuintal)}/qtl
              </p>
              <p
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  selectedMandi.change7dPercent >= 0 ? 'text-[#15803D]' : 'text-[#C2410C]'
                }`}
              >
                {selectedMandi.change7dPercent >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {formatDeltaPercent(selectedMandi.change7dPercent)} (7d)
              </p>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs">
            <span className="font-bold text-[#08090B]">
              {isHi ? '6 महीने का मूल्य रुझान (Jul–Dec 2026)' : '6-Month Price Trend (Jul–Dec 2026)'}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
                <input
                  type="checkbox"
                  checked={showMinMax}
                  onChange={(e) => setShowMinMax(e.target.checked)}
                  className="accent-[#163828]"
                />
                <span>Min / Max</span>
              </label>
              {selectedMandi.mspPerQuintal ? (
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={showMsp}
                    onChange={(e) => setShowMsp(e.target.checked)}
                    className="accent-[#163828]"
                  />
                  <span>Govt MSP</span>
                </label>
              ) : null}
            </div>
          </div>

          <MandiSixMonthLineChart
            data={selectedMandi.trend6m}
            showMinMax={showMinMax}
            showMsp={showMsp}
            height={265}
          />
        </Card>

        {/* Freight-Adjusted Verdict Card */}
        <Card className="flex flex-col justify-between rounded-[24px] bg-[#D9E8E7]/45 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-[#08090B]/70 uppercase">
                {isHi ? 'मंडी तुलना विश्लेषण' : 'Market Verdict & Net Realization'}
              </span>
              <Badge tone={selectedMandi.signal === 'HOLD_7_DAYS' ? 'amber' : 'emerald'}>
                {selectedMandi.signal.replace(/_/g, ' ')}
              </Badge>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#08090B]">
              {selectedMandi.signalReason}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-[#08090B]/10 bg-white p-3 text-center">
              <div>
                <span className="block text-[11px] font-semibold text-[#637166]">
                  {isHi ? 'न्यूनतम' : 'Min Price'}
                </span>
                <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                  {formatINR(selectedMandi.minPricePerQuintal)}
                </strong>
              </div>
              <div className="border-x border-[#08090B]/10">
                <span className="block text-[11px] font-semibold text-[#637166]">
                  {isHi ? 'मॉडल भाव' : 'Modal Price'}
                </span>
                <strong className="text-sm font-extrabold text-[#163828] tabular-nums">
                  {formatINR(selectedMandi.modalPricePerQuintal)}
                </strong>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-[#637166]">
                  {isHi ? 'अधिकतम' : 'Max Price'}
                </span>
                <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                  {formatINR(selectedMandi.maxPricePerQuintal)}
                </strong>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-[#A8C9C8] bg-white p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 text-[#3D4A40]">
                  <Truck className="h-4 w-4 text-[#637166]" aria-hidden="true" />
                  {isHi ? `भाड़ा (${selectedMandi.distanceKm} किमी)` : `Est. Freight (${selectedMandi.distanceKm} km)`}
                </span>
                <span className="font-semibold text-[#C2410C] tabular-nums">
                  -{formatINR(selectedMandi.transportPerQuintal)} / qtl
                </span>
              </div>
              {selectedMandi.mspPerQuintal ? (
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 text-[#3D4A40]">
                    <ShieldCheck className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    {isHi ? 'सरकारी MSP' : 'Govt. MSP Floor'}
                  </span>
                  <span className="font-semibold text-[#163828] tabular-nums">
                    {formatINR(selectedMandi.mspPerQuintal)} / qtl
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-[#E7E0CF] pt-2.5 text-base">
                <span className="font-bold text-[#08090B]">
                  {isHi ? `शुद्ध प्राप्ति (${lotQuintals} qtl)` : `Net Take-Home (${lotQuintals} qtl)`}
                </span>
                <span className="font-extrabold text-[#15803D] tabular-nums">
                  {formatINR(estimatedNetTotal)}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs font-medium text-[#08090B]/65">
            {selectedMandi.dataSourceLabel} • {selectedMandi.updatedAt}
          </p>
        </Card>
      </div>

      {/* Nearby Mandi Comparison Spotlight: Bhopal, Sehore, Indore, Ujjain */}
      <section aria-labelledby="nearby-mandi-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#08090B]/60 uppercase">
              {isHi ? 'नजदीकी मंडी तुलना (सैंपल बाज़ार)' : 'Nearby Mandi Comparison (Sample Markets)'}
            </p>
            <h2 id="nearby-mandi-heading" className="font-display text-lg font-extrabold text-[#08090B]">
              {isHi
                ? 'भोपाल, सीहोर, इंदौर और उज्जैन मंडियों की तुलना'
                : 'Bhopal, Sehore, Indore & Ujjain Market Snapshot'}
            </h2>
          </div>
          <Badge tone="neutral">Sample Demo Markets</Badge>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {nearbyMarkets.map((mkt) => {
            const active = mkt.id === selectedMandi.id;
            const net = mkt.modalPricePerQuintal - mkt.transportPerQuintal;
            return (
              <button
                key={mkt.district}
                type="button"
                onClick={() => setSelectedMandiId(mkt.id)}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-[#08090B] bg-[#CDF22B]/35 shadow-sm'
                    : 'border-[#08090B]/12 bg-white hover:border-[#08090B]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#08090B]">
                    <MapPin className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
                    {mkt.district}
                  </span>
                  <span className="text-[11px] font-semibold text-[#637166]">{mkt.distanceKm} km</span>
                </div>
                <p className="mt-1.5 truncate text-sm font-extrabold text-[#08090B]">
                  {mkt.mandiName}
                </p>
                <p className="text-xs font-semibold text-[#B45309]">
                  {isHi ? `${mkt.hindiCommodity} (${mkt.commodity})` : mkt.commodity}
                </p>
                <div className="mt-3 flex items-baseline justify-between border-t border-[#08090B]/10 pt-2">
                  <span className="font-display text-lg font-extrabold text-[#08090B] tabular-nums">
                    {formatINR(mkt.modalPricePerQuintal)}
                  </span>
                  <span className="text-xs font-bold text-[#15803D] tabular-nums">
                    Net {formatINR(net)}/qtl
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* View Mode Switcher for Price Cards & Comparison Table */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-extrabold text-[#08090B]">
          {isHi ? 'मंडी भाव कार्ड और तुलना तालिका' : 'Mandi Price Cards & Comparison Table'}
        </h2>
        <div
          role="group"
          aria-label="Mandi display mode"
          className="inline-flex rounded-full border border-[#08090B]/15 bg-white p-1"
        >
          <button
            type="button"
            onClick={() => setViewMode('both')}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold ${
              viewMode === 'both' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
              viewMode === 'cards' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
              viewMode === 'table' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
            }`}
          >
            <TableProperties className="h-3.5 w-3.5" aria-hidden="true" />
            Table
          </button>
        </div>
      </div>

      {/* Empty State if filters yield 0 */}
      {filteredMandis.length === 0 ? (
        <Card className="rounded-2xl text-center">
          <p className="text-sm font-bold text-[#08090B]">
            {isHi
              ? 'इन फ़िल्टर से कोई मंडी रिकॉर्ड नहीं मिला।'
              : 'No mandi records match your current search or filters.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-4 text-xs font-bold text-[#08090B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'सभी मंडियाँ दिखाएँ' : 'Show All Mandis'}</span>
          </button>
        </Card>
      ) : null}

      {/* Mandi Price Cards */}
      {(viewMode === 'both' || viewMode === 'cards') && filteredMandis.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMandis.map((m) => {
            const isSelected = m.id === selectedMandi.id;
            return (
              <Card
                key={m.id}
                className={`cursor-pointer rounded-[22px] transition-all ${
                  isSelected
                    ? 'border-[#08090B] ring-2 ring-[#CDF22B]'
                    : 'hover:border-[#08090B]/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedMandiId(m.id)}
                  className="w-full cursor-pointer text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-[#D9E8E7] px-2.5 py-0.5 text-xs font-bold text-[#08090B]">
                        {isHi ? `${m.hindiCommodity} · ${m.commodity}` : `${m.commodity} · ${m.hindiCommodity}`}
                      </span>
                      <h3 className="font-display mt-2 text-base font-extrabold text-[#08090B]">
                        {m.mandiName}
                      </h3>
                      <p className="text-xs font-medium text-[#637166]">
                        {m.district}, {m.state} • {m.variety}
                      </p>
                    </div>
                    <Badge tone="neutral">Sample Data</Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F3] p-2.5 text-center">
                    <div>
                      <span className="block text-[11px] text-[#637166]">
                        {isHi ? 'न्यूनतम' : 'Min'}
                      </span>
                      <strong className="text-xs font-bold text-[#08090B] tabular-nums sm:text-sm">
                        {formatINR(m.minPricePerQuintal)}
                      </strong>
                    </div>
                    <div className="border-x border-[#08090B]/10">
                      <span className="block text-[11px] text-[#637166]">
                        {isHi ? 'मॉडल' : 'Modal'}
                      </span>
                      <strong className="text-xs font-extrabold text-[#163828] tabular-nums sm:text-sm">
                        {formatINR(m.modalPricePerQuintal)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#637166]">
                        {isHi ? 'अधिकतम' : 'Max'}
                      </span>
                      <strong className="text-xs font-bold text-[#08090B] tabular-nums sm:text-sm">
                        {formatINR(m.maxPricePerQuintal)}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-[#637166]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {m.updatedAt}
                    </span>
                    <span className="font-bold text-[#08090B]">
                      {isHi ? '6-माह चार्ट देखें →' : 'View 6m chart →'}
                    </span>
                  </div>
                </button>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* Responsive Comparison Table */}
      {(viewMode === 'both' || viewMode === 'table') && filteredMandis.length > 0 ? (
        <Card padding="none" className="overflow-hidden rounded-[24px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E0CF] px-5 py-4">
            <div>
              <h3 id="mandi-table-caption" className="font-display text-base font-extrabold text-[#08090B]">
                {isHi
                  ? `मंडी भाव तुलना तालिका (${filteredMandis.length})`
                  : `Mandi Price Comparison Table (${filteredMandis.length})`}
              </h3>
              <p className="text-xs text-[#637166]">
                {isHi
                  ? 'किसी भी पंक्ति पर क्लिक करके उसका 6-महीने का चार्ट देखें।'
                  : 'Click any row to inspect its 6-month trend and freight-adjusted return.'}
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#637166]">
              Source: Sample Demo Dataset
            </span>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="mandi-table-caption"
            className="fd-table-wrapper p-3 sm:p-0"
          >
            <table className="fd-responsive-table fd-responsive-table--stackable text-sm">
              <caption className="sr-only">
                Mandi price comparison across crops, districts, minimum, maximum, and modal rates
              </caption>
              <thead className="bg-[#F3EFE4] text-left text-xs font-bold tracking-wide text-[#08090B]/75 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Mandi &amp; District</th>
                  <th scope="col" className="px-4 py-3.5">Crop</th>
                  <th scope="col" className="px-4 py-3.5">Min</th>
                  <th scope="col" className="px-4 py-3.5">Max</th>
                  <th scope="col" className="px-4 py-3.5">Modal</th>
                  <th scope="col" className="px-4 py-3.5">Updated &amp; Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE4]">
                {filteredMandis.map((m) => {
                  const isSelected = m.id === selectedMandi.id;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => setSelectedMandiId(m.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#D9E8E7]/55' : 'hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <th scope="row" className="px-5 py-3.5 font-bold text-[#08090B]">
                        <div>{m.mandiName}</div>
                        <div className="text-xs font-normal text-[#637166]">
                          {m.district}, {m.state} ({m.distanceKm} km)
                        </div>
                      </th>
                      <td data-label="Crop" className="px-4 py-3.5 font-semibold text-[#08090B]">
                        {isHi ? `${m.hindiCommodity} (${m.commodity})` : m.commodity}
                      </td>
                      <td data-label="Min Price" className="px-4 py-3.5 font-medium tabular-nums">
                        {formatINR(m.minPricePerQuintal)}
                      </td>
                      <td data-label="Max Price" className="px-4 py-3.5 font-medium tabular-nums">
                        {formatINR(m.maxPricePerQuintal)}
                      </td>
                      <td data-label="Modal Price" className="px-4 py-3.5 font-extrabold text-[#163828] tabular-nums">
                        {formatINR(m.modalPricePerQuintal)}/qtl
                      </td>
                      <td data-label="Updated & Source" className="px-4 py-3.5 text-xs text-[#637166]">
                        <div>{m.updatedAt}</div>
                        <div className="font-bold text-[#08090B]/70">Sample Data</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
};
