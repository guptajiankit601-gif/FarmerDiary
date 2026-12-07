import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenText,
  CalendarDays,
  Edit3,
  FileText,
  IndianRupee,
  Layers,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { DiaryEntry, ExpenseCategory, SeasonName } from '@/data/types';
import { MANDI_CROPS } from '@/data/indianStatesAndMandis';
import { useFarmer } from '@/context/FarmerContext';
import { useFormAccessibilitySync } from '@/hooks/useFormValidation';
import { formatINR, formatShortDate } from '@/utils/formatters';
import { Badge, Button, Card, PageHeader, StatCard } from '@/components/ui/Primitives';
import { ExpenseCategoryChart, ExpenseTrendChart } from '@/components/charts/FarmCharts';

export const EXPENSE_CATEGORIES: { value: ExpenseCategory; hi: string }[] = [
  { value: 'Land preparation', hi: 'खेत की तैयारी' },
  { value: 'Seeds', hi: 'बीज' },
  { value: 'Sowing', hi: 'बुवाई' },
  { value: 'Fertilizers', hi: 'खाद / उर्वरक' },
  { value: 'Pesticides', hi: 'कीटनाशक / दवा' },
  { value: 'Irrigation', hi: 'सिंचाई' },
  { value: 'Labour', hi: 'मज़दूरी' },
  { value: 'Harvesting', hi: 'कटाई' },
  { value: 'Transportation', hi: 'परिवहन / भाड़ा' },
  { value: 'Other', hi: 'अन्य खर्च' },
];

const LEGACY_CATEGORY_MAP: Record<string, ExpenseCategory> = {
  Fertilizer: 'Fertilizers',
  Spray: 'Pesticides',
  Labor: 'Labour',
  Harvest: 'Harvesting',
  Sale: 'Other',
};

function normalizeCategory(cat: DiaryEntry['category']): ExpenseCategory {
  return (LEGACY_CATEGORY_MAP[cat] ?? cat) as ExpenseCategory;
}

function getCategoryHindi(cat: ExpenseCategory): string {
  return EXPENSE_CATEGORIES.find((c) => c.value === cat)?.hi ?? cat;
}

const SEASONS: SeasonName[] = ['Kharif', 'Rabi', 'Zaid'];

export const FarmDiaryView: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAccessibilitySync(formRef);

  const { activeFarmer, diary, plots, addDiaryEntry, updateDiaryEntry, deleteDiaryEntry } =
    useFarmer();
  const isHi = activeFarmer.language !== 'EN';

  // Add / Edit Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [crop, setCrop] = useState<string>(plots[0]?.crop ?? 'Wheat');
  const [season, setSeason] = useState<SeasonName>('Rabi');
  const [category, setCategory] = useState<ExpenseCategory>('Fertilizers');
  const [amountINR, setAmountINR] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState<string>('');

  // History Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpenseCategory>('All');
  const [seasonFilter, setSeasonFilter] = useState<'All' | SeasonName>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Expense records only (plus any legacy expense items)
  const allExpenses = useMemo(
    () =>
      diary
        .filter((d) => d.flow !== 'income')
        .map((d) => ({
          ...d,
          normalizedCategory: normalizeCategory(d.category),
          resolvedSeason: d.season ?? ('Rabi' as SeasonName),
        }))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [diary],
  );

  // Filtered records for history & season report
  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allExpenses.filter((item) => {
      if (categoryFilter !== 'All' && item.normalizedCategory !== categoryFilter) return false;
      if (seasonFilter !== 'All' && item.resolvedSeason !== seasonFilter) return false;
      if (fromDate && item.date < fromDate) return false;
      if (toDate && item.date > toDate) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.crop.toLowerCase().includes(q) ||
        item.normalizedCategory.toLowerCase().includes(q) ||
        item.resolvedSeason.toLowerCase().includes(q)
      );
    });
  }, [allExpenses, categoryFilter, seasonFilter, fromDate, toDate, searchQuery]);

  // Financial Summaries (calculated over filteredExpenses so report & charts stay interactive)
  const totalExpenses = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amountINR, 0),
    [filteredExpenses],
  );

  const categoryBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    filteredExpenses.forEach((item) => {
      map.set(
        item.normalizedCategory,
        (map.get(item.normalizedCategory) ?? 0) + item.amountINR,
      );
    });
    return Array.from(map.entries())
      .map(([cat, amount]) => ({
        categoryKey: cat,
        category: isHi ? getCategoryHindi(cat) : cat,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses, isHi]);

  const monthlyBreakdown = useMemo(() => {
    const map = new Map<string, { label: string; amount: number }>();
    const sortedAsc = [...filteredExpenses].sort((a, b) => a.date.localeCompare(b.date));
    sortedAsc.forEach((item) => {
      const ym = item.date.slice(0, 7);
      const parsed = new Date(`${ym}-01`);
      const label = Number.isNaN(parsed.getTime())
        ? ym
        : new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' }).format(parsed);
      const existing = map.get(ym);
      map.set(ym, { label, amount: (existing?.amount ?? 0) + item.amountINR });
    });
    return Array.from(map.values()).map((v) => ({ month: v.label, amount: v.amount }));
  }, [filteredExpenses]);

  const cropBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    filteredExpenses.forEach((item) => {
      map.set(item.crop, (map.get(item.crop) ?? 0) + item.amountINR);
    });
    return Array.from(map.entries())
      .map(([cropName, amount]) => ({ cropName, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  const topCategory = categoryBreakdown[0];
  const topCrop = cropBreakdown[0];
  const latestMonth = monthlyBreakdown[monthlyBreakdown.length - 1];

  const resetForm = () => {
    setEditingId(null);
    setCrop(plots[0]?.crop ?? 'Wheat');
    setSeason('Rabi');
    setCategory('Fertilizers');
    setAmountINR('');
    setDate(new Date().toISOString().slice(0, 10));
    setDescription('');
    // Clear browser :user-invalid state and fallback classes after submit/cancel
    window.requestAnimationFrame(() => {
      formRef.current?.reset();
      formRef.current?.querySelectorAll<HTMLElement>('input, select, textarea').forEach((el) => {
        el.setAttribute('aria-invalid', 'false');
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        el.removeAttribute('aria-describedby');
      });
    });
  };

  const handleEditClick = (item: (typeof allExpenses)[number]) => {
    setEditingId(item.id);
    setCrop(item.crop);
    setSeason(item.resolvedSeason);
    setCategory(item.normalizedCategory);
    setAmountINR(String(item.amountINR));
    setDate(item.date);
    setDescription(item.notes || item.title);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    const matchingPlot = plots.find((p) => p.crop === crop) ?? plots[0];
    const cleanDesc = description.trim();
    const payload: Omit<DiaryEntry, 'id'> = {
      date,
      plotId: matchingPlot?.id ?? 'plot_general',
      plotName: matchingPlot?.name ?? `${crop} Plot`,
      crop,
      season,
      category,
      title: cleanDesc.length > 52 ? `${cleanDesc.slice(0, 49)}...` : cleanDesc,
      notes: cleanDesc,
      amountINR: Math.max(1, Number(amountINR) || 0),
      flow: 'expense',
    };

    if (editingId) {
      updateDiaryEntry(editingId, payload);
    } else {
      addDiaryEntry(payload);
    }
    resetForm();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setSeasonFilter('All');
    setFromDate('');
    setToDate('');
  };

  const handlePrintPdfReport = () => {
    window.print();
  };

  const cropChoices = useMemo(() => {
    const base: { key: string; label: string }[] = MANDI_CROPS.map((c) => ({
      key: c.key,
      label: isHi ? `${c.hindi} (${c.key})` : c.key,
    }));
    plots.forEach((p) => {
      if (!base.some((b) => b.key === p.crop)) {
        base.push({ key: p.crop, label: p.crop });
      }
    });
    return base;
  }, [plots, isHi]);

  return (
    <div className="space-y-6">
      {/* Print-Only Header for PDF Report */}
      <div className="hidden border-b-2 border-[#08090B] pb-4 print:block">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl font-extrabold text-[#08090B]">
              FARMERDIARY — Season Expense Financial Report
            </p>
            <p className="mt-1 text-sm text-[#3D4A40]">
              Farmer: <strong>{activeFarmer.name}</strong> • {activeFarmer.village},{' '}
              {activeFarmer.district} ({activeFarmer.state}) • {activeFarmer.totalAcres} Acres
            </p>
          </div>
          <div className="text-right text-xs text-[#3D4A40]">
            <p>Season Filter: {seasonFilter}</p>
            <p>Generated: {formatShortDate(new Date().toISOString().slice(0, 10))}</p>
          </div>
        </div>
      </div>

      <div className="print:hidden">
        <PageHeader
          eyebrow={isHi ? 'सीज़न खर्चा डायरी व हिसाब किताब' : 'Season Expense Diary & Ledger'}
          title={isHi ? 'खेत खर्चा डायरी और सीज़न रिपोर्ट' : 'Season Expense Diary'}
          subtitle={
            isHi
              ? 'हर फसल और सीज़न (खरीफ, रबी, ज़ायद) का खर्चा दर्ज करें, श्रेणी-वार ग्राफ़ देखें और PDF रिपोर्ट प्रिंट करें।'
              : 'Record every rupee spent by crop, season, and category, analyze spending trends, and export a printable PDF season report.'
          }
          actions={
            <Button variant="amber" onClick={handlePrintPdfReport}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'PDF रिपोर्ट प्रिंट / सेव करें' : 'Print / Save PDF Report'}</span>
            </Button>
          }
        />
      </div>

      {/* 4 Financial Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={isHi ? 'कुल खर्च (Total Expenses)' : 'Total Expenses'}
          value={formatINR(totalExpenses)}
          subtext={`${filteredExpenses.length} ${isHi ? 'खर्चा प्रविष्टियाँ' : 'expense records'}`}
          icon={IndianRupee}
          tone="forest"
        />
        <StatCard
          label={isHi ? 'सबसे बड़ी खर्च श्रेणी' : 'Top Spending Category'}
          value={topCategory ? formatINR(topCategory.amount) : '₹0'}
          subtext={topCategory ? topCategory.category : isHi ? 'कोई डेटा नहीं' : 'No records'}
          icon={Layers}
          tone="amber"
        />
        <StatCard
          label={isHi ? 'नवीनतम मासिक खर्च' : 'Latest Month Spend'}
          value={latestMonth ? formatINR(latestMonth.amount) : '₹0'}
          subtext={latestMonth ? latestMonth.month : '-'}
          icon={CalendarDays}
          tone="clay"
        />
        <StatCard
          label={isHi ? 'सर्वाधिक खर्च वाली फसल' : 'Highest Spend Crop'}
          value={topCrop ? formatINR(topCrop.amount) : '₹0'}
          subtext={topCrop ? `${topCrop.cropName}` : '-'}
          icon={Sprout}
          tone="emerald"
        />
      </div>

      {/* Add / Edit Expense Form + Expense History */}
      <div className="grid gap-6 lg:grid-cols-12 print:hidden">
        {/* Left: Add / Edit Expense Form */}
        <Card className="rounded-[24px] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#08090B]">
                {editingId
                  ? isHi
                    ? 'खर्चा प्रविष्टि संपादित करें'
                    : 'Edit Expense Entry'
                  : isHi
                    ? 'नया खर्चा जोड़ें'
                    : 'Add New Expense'}
              </h2>
              <p className="text-xs text-[#637166]">
                {isHi ? 'सभी जानकारी आपके डिवाइस में सहेजी जाएगी।' : 'Saved automatically in LocalStorage.'}
              </p>
            </div>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#08090B]/20 px-3 py-1 text-xs font-bold text-[#08090B]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'रद्द करें' : 'Cancel'}</span>
              </button>
            ) : null}
          </div>

          <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="exp-crop" className="block text-xs font-bold text-[#08090B] uppercase">
                  {isHi ? 'फसल (Crop)' : 'Crop'} <span className="text-[#CC5500]">*</span>
                </label>
                <select
                  id="exp-crop"
                  name="crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  {cropChoices.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exp-season" className="block text-xs font-bold text-[#08090B] uppercase">
                  {isHi ? 'सीज़न (Season)' : 'Season'} <span className="text-[#CC5500]">*</span>
                </label>
                <select
                  id="exp-season"
                  name="season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value as SeasonName)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>
                      {s === 'Kharif'
                        ? isHi
                          ? 'खरीफ (Kharif)'
                          : 'Kharif'
                        : s === 'Rabi'
                          ? isHi
                            ? 'रबी (Rabi)'
                            : 'Rabi'
                          : isHi
                            ? 'ज़ायद (Zaid)'
                            : 'Zaid'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="exp-category" className="block text-xs font-bold text-[#08090B] uppercase">
                {isHi ? 'खर्च श्रेणी (Expense Category)' : 'Expense Category'}{' '}
                <span className="text-[#CC5500]">*</span>
              </label>
              <select
                id="exp-category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {isHi ? `${cat.hi} (${cat.value})` : `${cat.value} (${cat.hi})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="exp-amount" className="block text-xs font-bold text-[#08090B] uppercase">
                  {isHi ? 'राशि (Amount ₹)' : 'Amount (₹)'} <span className="text-[#CC5500]">*</span>
                </label>
                <input
                  id="exp-amount"
                  name="amount"
                  type="number"
                  required
                  min={1}
                  max={10000000}
                  step={1}
                  data-error="exp-amount-error"
                  value={amountINR}
                  onChange={(e) => setAmountINR(e.target.value)}
                  placeholder="e.g. 1800"
                  className="fd-input mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold tabular-nums"
                />
                <div
                  id="exp-amount-error"
                  className="fd-error-msg mt-1 hidden items-center gap-1 text-xs font-medium text-[#CC5500]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Error: Enter a valid amount in ₹ (minimum ₹1).</span>
                </div>
              </div>

              <div>
                <label htmlFor="exp-date" className="block text-xs font-bold text-[#08090B] uppercase">
                  {isHi ? 'तारीख़ (Date)' : 'Date'} <span className="text-[#CC5500]">*</span>
                </label>
                <input
                  id="exp-date"
                  name="date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="fd-input mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="exp-desc" className="block text-xs font-bold text-[#08090B] uppercase">
                {isHi ? 'विवरण (Description)' : 'Description'}{' '}
                <span className="text-[#CC5500]">*</span>
              </label>
              <textarea
                id="exp-desc"
                name="description"
                rows={3}
                required
                minLength={3}
                data-error="exp-desc-error"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isHi
                    ? 'जैसे: 2 बोरी DAP खाद और मजदूरी...'
                    : 'e.g. 2 bags DAP fertilizer + spreading labour...'
                }
                className="fd-input mt-1 w-full rounded-xl border border-[#08090B]/20 bg-white p-3 text-sm"
              />
              <div
                id="exp-desc-error"
                className="fd-error-msg mt-1 hidden items-center gap-1 text-xs font-medium text-[#CC5500]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Error: Enter a short description (at least 3 characters).</span>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#CDF22B] px-6 py-3 text-sm font-bold text-[#08090B] transition-transform hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {editingId
                  ? isHi
                    ? 'परिवर्तन सहेजें (Update Expense)'
                    : 'Update Expense'
                  : isHi
                    ? 'खर्चा सहेजें (Save Expense)'
                    : 'Add Expense'}
              </span>
            </button>
          </form>
        </Card>

        {/* Right: Search, Filters & Expense History List */}
        <Card className="rounded-[24px] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#08090B]">
              {isHi
                ? `खर्चा इतिहास (${filteredExpenses.length})`
                : `Expense History (${filteredExpenses.length})`}
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-[#08090B]/15 bg-[#FAF8F3] px-3 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'फ़िल्टर हटाएँ' : 'Reset'}</span>
            </button>
          </div>

          {/* Search & Filter Controls */}
          <search className="mb-4 space-y-3 rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="diary-search" className="block text-[11px] font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'खोजें (Search)' : 'Search'}
                </label>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#637166]"
                    aria-hidden="true"
                  />
                  <input
                    id="diary-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isHi ? 'फसल, खाद, विवरण खोजें...' : 'Search crop, note, category...'}
                    className="min-h-[40px] w-full rounded-xl border border-[#08090B]/20 bg-white pr-3 pl-9 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="diary-cat-filter" className="block text-[11px] font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'श्रेणी फ़िल्टर' : 'Category Filter'}
                </label>
                <select
                  id="diary-cat-filter"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as 'All' | ExpenseCategory)
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  <option value="All">{isHi ? 'सभी श्रेणियाँ' : 'All Categories'}</option>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {isHi ? `${c.hi} (${c.value})` : c.value}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="diary-season-filter" className="block text-[11px] font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'सीज़न' : 'Season'}
                </label>
                <select
                  id="diary-season-filter"
                  value={seasonFilter}
                  onChange={(e) => setSeasonFilter(e.target.value as 'All' | SeasonName)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                >
                  <option value="All">{isHi ? 'सभी सीज़न' : 'All Seasons'}</option>
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="diary-from-date" className="block text-[11px] font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'तारीख़ से (From)' : 'From Date'}
                </label>
                <input
                  id="diary-from-date"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#08090B]/20 bg-white px-2.5 text-xs font-semibold"
                />
              </div>

              <div>
                <label htmlFor="diary-to-date" className="block text-[11px] font-bold text-[#08090B]/70 uppercase">
                  {isHi ? 'तारीख़ तक (To)' : 'To Date'}
                </label>
                <input
                  id="diary-to-date"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#08090B]/20 bg-white px-2.5 text-xs font-semibold"
                />
              </div>
            </div>
          </search>

          {filteredExpenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#08090B]/20 p-8 text-center">
              <BookOpenText className="mx-auto h-8 w-8 text-[#637166]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#08090B]">
                {isHi ? 'कोई खर्चा रिकॉर्ड नहीं मिला' : 'No matching expense records'}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 cursor-pointer rounded-full border border-[#08090B] bg-[#CDF22B] px-4 py-1.5 text-xs font-bold text-[#08090B]"
              >
                {isHi ? 'सभी रिकॉर्ड दिखाएँ' : 'Show All Records'}
              </button>
            </div>
          ) : (
            <ul className="max-h-[560px] space-y-2.5 overflow-y-auto pr-1">
              {filteredExpenses.map((entry) => (
                <li
                  key={entry.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    editingId === entry.id
                      ? 'border-[#08090B] bg-[#D9E8E7]/50'
                      : 'border-[#08090B]/10 bg-[#FAF8F3]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="forest">
                          {isHi
                            ? getCategoryHindi(entry.normalizedCategory)
                            : entry.normalizedCategory}
                        </Badge>
                        <Badge tone="neutral">{entry.resolvedSeason}</Badge>
                        <span className="text-xs font-semibold text-[#637166]">
                          {formatShortDate(entry.date)} • {entry.crop}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-[#08090B]">{entry.notes}</p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className="font-display text-base font-extrabold text-[#08090B] tabular-nums">
                        {formatINR(entry.amountINR)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditClick(entry)}
                          aria-label={`Edit expense ${entry.notes}`}
                          className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-lg border border-[#08090B]/15 bg-white text-[#08090B] hover:bg-[#CDF22B]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingId === entry.id) resetForm();
                            deleteDiaryEntry(entry.id);
                          }}
                          aria-label={`Delete expense ${entry.notes}`}
                          className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-lg border border-[#08090B]/15 bg-white text-[#637166] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Recharts Category-wise Spending & Monthly Expense Trends */}
      <div className="grid gap-6 lg:grid-cols-2 print:hidden">
        <Card className="rounded-[24px]">
          <h3 className="font-display text-base font-extrabold text-[#08090B]">
            {isHi ? 'श्रेणी-वार खर्च (Category-wise Spending)' : 'Category-wise Spending'}
          </h3>
          <p className="mb-3 text-xs text-[#637166]">
            {isHi ? 'किस मद में कितना पैसा खर्च हुआ।' : 'Breakdown across all 10 expense categories.'}
          </p>
          <ExpenseCategoryChart
            data={categoryBreakdown.map((c) => ({ category: c.category, amount: c.amount }))}
            height={265}
          />
        </Card>

        <Card className="rounded-[24px]">
          <h3 className="font-display text-base font-extrabold text-[#08090B]">
            {isHi ? 'मासिक खर्च रुझान (Monthly Expense Trend)' : 'Monthly Expense Trend'}
          </h3>
          <p className="mb-3 text-xs text-[#637166]">
            {isHi ? 'हर महीने कुल खेत खर्च का उतार-चढ़ाव।' : 'Month-by-month cumulative cash outlay.'}
          </p>
          <ExpenseTrendChart data={monthlyBreakdown} height={265} />
        </Card>
      </div>

      {/* Complete Financial Breakdown: Category-wise, Crop-wise, Monthly + Printable Season Report */}
      <section aria-labelledby="season-report-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#08090B]/60 uppercase">
              {isHi ? 'सीज़न वित्तीय रिपोर्ट' : 'Complete Season Financial History'}
            </p>
            <h2 id="season-report-heading" className="font-display text-xl font-extrabold text-[#08090B]">
              {isHi
                ? 'फसल-वार, श्रेणी-वार और मासिक सारांश रिपोर्ट'
                : 'Crop-wise, Category-wise & Printable Season Report'}
            </h2>
          </div>
          <Button variant="secondary" size="sm" onClick={handlePrintPdfReport} className="print:hidden">
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'प्रिंट / PDF सेव करें' : 'Export Printable PDF'}</span>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Crop-wise Summary */}
          <Card className="rounded-[22px]">
            <h3 className="mb-3 font-display text-sm font-extrabold text-[#08090B] uppercase">
              {isHi ? 'फसल-वार खर्च' : 'Crop-wise Expenses'}
            </h3>
            <ul className="space-y-2 text-sm">
              {cropBreakdown.map((c) => (
                <li key={c.cropName} className="flex items-center justify-between border-b border-[#F3EFE4] pb-1.5">
                  <span className="font-semibold text-[#08090B]">{c.cropName}</span>
                  <strong className="tabular-nums text-[#163828]">{formatINR(c.amount)}</strong>
                </li>
              ))}
            </ul>
          </Card>

          {/* Category-wise Summary */}
          <Card className="rounded-[22px]">
            <h3 className="mb-3 font-display text-sm font-extrabold text-[#08090B] uppercase">
              {isHi ? 'श्रेणी-वार खर्च' : 'Category-wise Expenses'}
            </h3>
            <ul className="space-y-2 text-sm">
              {categoryBreakdown.map((c) => (
                <li key={c.categoryKey} className="flex items-center justify-between border-b border-[#F3EFE4] pb-1.5">
                  <span className="font-semibold text-[#08090B]">{c.category}</span>
                  <strong className="tabular-nums text-[#163828]">{formatINR(c.amount)}</strong>
                </li>
              ))}
            </ul>
          </Card>

          {/* Monthly Summary */}
          <Card className="rounded-[22px]">
            <h3 className="mb-3 font-display text-sm font-extrabold text-[#08090B] uppercase">
              {isHi ? 'मासिक खर्च' : 'Monthly Expenses'}
            </h3>
            <ul className="space-y-2 text-sm">
              {monthlyBreakdown.map((m) => (
                <li key={m.month} className="flex items-center justify-between border-b border-[#F3EFE4] pb-1.5">
                  <span className="font-semibold text-[#08090B]">{m.month}</span>
                  <strong className="tabular-nums text-[#163828]">{formatINR(m.amount)}</strong>
                </li>
              ))}
              <li className="flex items-center justify-between pt-2 text-base">
                <span className="font-extrabold text-[#08090B]">
                  {isHi ? 'कुल योग' : 'Grand Total'}
                </span>
                <strong className="font-extrabold tabular-nums text-[#15803D]">
                  {formatINR(totalExpenses)}
                </strong>
              </li>
            </ul>
          </Card>
        </div>

        {/* Printable Itemized Ledger Table */}
        <Card padding="none" className="overflow-hidden rounded-[22px]">
          <div className="border-b border-[#E7E0CF] px-5 py-3.5">
            <h3 id="season-ledger-caption" className="font-display text-sm font-extrabold text-[#08090B] uppercase">
              {isHi ? 'संपूर्ण सीज़न खाता बही' : 'Itemized Season Expense Ledger'}
            </h3>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="season-ledger-caption"
            className="fd-table-wrapper p-3 sm:p-0"
          >
            <table className="fd-responsive-table fd-responsive-table--stackable text-sm">
              <caption className="sr-only">Complete season expense ledger for printing and review</caption>
              <thead className="bg-[#F3EFE4] text-left text-xs font-bold text-[#08090B]/75 uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Crop</th>
                  <th scope="col" className="px-4 py-3">Season</th>
                  <th scope="col" className="px-4 py-3">Category</th>
                  <th scope="col" className="px-4 py-3">Description</th>
                  <th scope="col" className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE4]">
                {filteredExpenses.map((row) => (
                  <tr key={row.id}>
                    <th scope="row" className="px-4 py-2.5 font-semibold whitespace-nowrap">
                      {formatShortDate(row.date)}
                    </th>
                    <td data-label="Crop" className="px-4 py-2.5 font-semibold">
                      {row.crop}
                    </td>
                    <td data-label="Season" className="px-4 py-2.5">
                      {row.resolvedSeason}
                    </td>
                    <td data-label="Category" className="px-4 py-2.5">
                      {isHi ? getCategoryHindi(row.normalizedCategory) : row.normalizedCategory}
                    </td>
                    <td data-label="Description" className="px-4 py-2.5 text-[#3D4A40]">
                      {row.notes}
                    </td>
                    <td data-label="Amount" className="px-4 py-2.5 text-right font-bold tabular-nums">
                      {formatINR(row.amountINR)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </div>
  );
};
