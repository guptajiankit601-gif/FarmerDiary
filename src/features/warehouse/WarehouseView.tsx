import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
  Warehouse,
} from 'lucide-react';
import { WAREHOUSE_DIRECTORY } from '@/data/warehouseDirectoryData';
import { WarehouseDirectoryItem } from '@/data/types';
import { useFarmer } from '@/context/FarmerContext';
import { useFormAccessibilitySync } from '@/hooks/useFormValidation';
import { formatIndianNumber, formatINR, formatShortDate } from '@/utils/formatters';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';

export const WarehouseView: React.FC = () => {
  const enquiryFormRef = useRef<HTMLFormElement>(null);
  useFormAccessibilitySync(enquiryFormRef);

  const {
    activeFarmer,
    warehouseLots,
    warehouseEnquiries,
    inputStock,
    submitWarehouseEnquiry,
    toggleEnwrPledge,
    updateInputStockQty,
  } = useFarmer();

  const isHi = activeFarmer.language !== 'EN';

  const [activeSubTab, setActiveSubTab] = useState<'directory' | 'mystock'>('directory');

  // Directory Search & 3 Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [costFilter, setCostFilter] = useState<string>('All');
  const [capacityFilter, setCapacityFilter] = useState<string>('All');

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>(
    WAREHOUSE_DIRECTORY[0].id,
  );

  // Enquiry Form State
  const [enqName, setEnqName] = useState(activeFarmer.name);
  const [enqPhone, setEnqPhone] = useState(activeFarmer.phone || '+91 98230 44129');
  const [enqCrop, setEnqCrop] = useState(activeFarmer.primaryCrops[0] ?? 'Wheat');
  const [enqTons, setEnqTons] = useState('5');
  const [enqMonths, setEnqMonths] = useState('3');
  const [enqNotes, setEnqNotes] = useState('');

  const locations = useMemo(
    () => ['All', ...Array.from(new Set(WAREHOUSE_DIRECTORY.map((w) => w.district)))],
    [],
  );

  const filteredWarehouses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WAREHOUSE_DIRECTORY.filter((w) => {
      if (locationFilter !== 'All' && w.district !== locationFilter) return false;
      if (costFilter === 'low' && w.pricePerTonPerMonthINR > 400) return false;
      if (costFilter === 'mid' && (w.pricePerTonPerMonthINR <= 400 || w.pricePerTonPerMonthINR > 700))
        return false;
      if (costFilter === 'cold' && w.pricePerTonPerMonthINR <= 700) return false;
      if (capacityFilter === '2500+' && w.totalCapacityMT < 2500) return false;
      if (capacityFilter === '4000+' && w.totalCapacityMT < 4000) return false;
      if (capacityFilter === '6000+' && w.totalCapacityMT < 6000) return false;

      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.hindiName.toLowerCase().includes(q) ||
        w.district.toLowerCase().includes(q) ||
        w.facilityType.toLowerCase().includes(q) ||
        w.supportedCrops.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, locationFilter, costFilter, capacityFilter]);

  const selectedWarehouse: WarehouseDirectoryItem =
    filteredWarehouses.find((w) => w.id === selectedWarehouseId) ??
    filteredWarehouses[0] ??
    WAREHOUSE_DIRECTORY[0];

  const resetFilters = () => {
    setSearchQuery('');
    setLocationFilter('All');
    setCostFilter('All');
    setCapacityFilter('All');
  };

  const handleEnquirySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    submitWarehouseEnquiry({
      warehouseId: selectedWarehouse.id,
      warehouseName: selectedWarehouse.name,
      district: selectedWarehouse.district,
      farmerName: enqName.trim(),
      phone: enqPhone.trim(),
      crop: enqCrop.trim(),
      quantityTons: Math.max(0.5, Number(enqTons) || 1),
      durationMonths: Math.max(1, Number(enqMonths) || 1),
      notes: enqNotes.trim() || 'Interested in storage availability and e-NWR terms.',
    });

    setEnqNotes('');
  };

  const estMonthlyBill =
    (Number(enqTons) || 0) * selectedWarehouse.pricePerTonPerMonthINR;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isHi ? 'कृषि भंडारण व गोदाम निर्देशिका' : 'Agricultural Storage & Godown Directory'}
        title={isHi ? 'गोदाम निर्देशिका व पूछताछ' : 'Warehouse Directory & Storage Enquiry'}
        subtitle={
          isHi
            ? 'अपने ज़िले के पास गोदाम और कोल्ड स्टोरेज के किराए (प्रति टन, मासिक, वार्षिक), क्षमता और संपर्क विवरण देखें।'
            : 'Search agricultural warehouses and cold storages by location, capacity, and monthly/yearly storage charges.'
        }
      />

      {/* Prototype Honesty Disclosure */}
      <div
        role="note"
        className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/65 px-4 py-3 text-xs text-[#08090B]"
      >
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#163828]" aria-hidden="true" />
          <p>
            <strong>Sample Warehouse Directory Notice:</strong> Facility capacities, rates, and
            contacts are sample demo records. This prototype stores storage enquiries locally in
            your browser and does <strong>not</strong> process online payments or issue confirmed
            bookings.
          </p>
        </div>
        <span className="rounded-full border border-[#08090B]/20 bg-white px-3 py-1 font-bold whitespace-nowrap">
          Sample Directory • Enquiry Only
        </span>
      </div>

      {/* Sub-Tabs: Directory vs My Stored Lots */}
      <div
        role="tablist"
        aria-label="Warehouse views"
        className="inline-flex rounded-full border border-[#08090B]/15 bg-white p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'directory'}
          onClick={() => setActiveSubTab('directory')}
          className={`min-h-[40px] cursor-pointer rounded-full px-4 text-xs font-extrabold sm:text-sm ${
            activeSubTab === 'directory'
              ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]'
              : 'text-[#08090B]/70'
          }`}
        >
          {isHi ? 'गोदाम निर्देशिका (6 केंद्र)' : 'Warehouse Directory (6)'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'mystock'}
          onClick={() => setActiveSubTab('mystock')}
          className={`min-h-[40px] cursor-pointer rounded-full px-4 text-xs font-extrabold sm:text-sm ${
            activeSubTab === 'mystock'
              ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]'
              : 'text-[#08090B]/70'
          }`}
        >
          {isHi ? 'मेरा भंडार व खाद स्टॉक' : 'My Stored Lots & Input Stock'}
        </button>
      </div>

      {activeSubTab === 'directory' ? (
        <div className="space-y-6">
          {/* Search & 3 Filters: Location, Storage Cost, Capacity */}
          <Card padding="md" className="rounded-[24px]">
            <search className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="wh-search" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                    {isHi ? 'गोदाम या फसल खोजें' : 'Search Warehouse / Crop'}
                  </label>
                  <div className="relative mt-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#637166]"
                      aria-hidden="true"
                    />
                    <input
                      id="wh-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. Sehore, Cold, Wheat..."
                      className="min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white pr-3 pl-9 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="wh-location" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                    Location (District)
                  </label>
                  <select
                    id="wh-location"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                  >
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc === 'All' ? 'All Districts' : loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="wh-cost" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                    Storage Cost (₹/Ton/Mo)
                  </label>
                  <select
                    id="wh-cost"
                    value={costFilter}
                    onChange={(e) => setCostFilter(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                  >
                    <option value="All">All Rates</option>
                    <option value="low">Budget Grain (≤ ₹400/ton/mo)</option>
                    <option value="mid">Mid-Tier / Shed (₹401–₹700)</option>
                    <option value="cold">Cold Storage (&gt; ₹700/ton/mo)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="wh-capacity" className="block text-xs font-bold text-[#08090B]/70 uppercase">
                    Min Capacity (MT)
                  </label>
                  <select
                    id="wh-capacity"
                    value={capacityFilter}
                    onChange={(e) => setCapacityFilter(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-semibold"
                  >
                    <option value="All">Any Capacity</option>
                    <option value="2500+">2,500+ MT</option>
                    <option value="4000+">4,000+ MT</option>
                    <option value="6000+">6,000+ MT</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#08090B]/10 pt-3">
                <p className="text-xs font-semibold text-[#637166]">
                  Showing {filteredWarehouses.length} sample storage facilities
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#08090B]/15 bg-[#FAF8F3] px-3 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              </div>
            </search>
          </Card>

          {/* Directory Cards + Selected Warehouse Details & Enquiry Form */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Warehouse Cards */}
            <div className="space-y-4 lg:col-span-7">
              {filteredWarehouses.length === 0 ? (
                <Card className="rounded-[24px] text-center">
                  <Warehouse className="mx-auto h-8 w-8 text-[#637166]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold text-[#08090B]">
                    No warehouses match these filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 cursor-pointer rounded-full border border-[#08090B] bg-[#CDF22B] px-4 py-1.5 text-xs font-bold"
                  >
                    Show All Warehouses
                  </button>
                </Card>
              ) : (
                filteredWarehouses.map((wh) => {
                  const isSelected = wh.id === selectedWarehouse.id;
                  return (
                    <Card
                      key={wh.id}
                      className={`rounded-[24px] transition-all ${
                        isSelected
                          ? 'border-2 border-[#08090B] ring-2 ring-[#CDF22B]'
                          : 'hover:border-[#08090B]/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="forest">{wh.facilityType}</Badge>
                            {wh.enwrAvailable ? (
                              <Badge tone="emerald">
                                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                e-NWR
                              </Badge>
                            ) : null}
                            <Badge tone="neutral">Sample Data</Badge>
                          </div>
                          <h2 className="font-display mt-2 text-lg font-extrabold text-[#08090B]">
                            {wh.name}
                          </h2>
                          <p className="text-xs font-semibold text-[#B45309]">{wh.hindiName}</p>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#637166]">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {wh.district}, {wh.state} • {wh.distanceKm} km away
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedWarehouseId(wh.id)}
                          className={`min-h-[40px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors ${
                            isSelected
                              ? 'border-[#08090B] bg-[#CDF22B] text-[#08090B]'
                              : 'border-[#08090B]/20 bg-[#FAF8F3] text-[#08090B] hover:bg-[#D9E8E7]'
                          }`}
                        >
                          {isSelected ? 'Selected Details' : 'View Details & Enquire'}
                        </button>
                      </div>

                      {/* Capacity & Pricing Grid */}
                      <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-[#FAF8F3] p-3.5 text-xs sm:grid-cols-4">
                        <div>
                          <span className="block text-[#637166]">Capacity</span>
                          <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                            {formatIndianNumber(wh.totalCapacityMT, 0)} MT
                          </strong>
                          <span className="block text-[11px] text-[#15803D]">
                            {formatIndianNumber(wh.availableCapacityMT, 0)} MT free
                          </span>
                        </div>
                        <div>
                          <span className="block text-[#637166]">Price / Ton</span>
                          <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                            {formatINR(wh.pricePerTonPerMonthINR)}/mo
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[#637166]">Monthly / Qtl</span>
                          <strong className="text-sm font-extrabold text-[#163828] tabular-nums">
                            {formatINR(wh.monthlyChargePerQuintalINR)}/qtl
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[#637166]">Yearly / Ton</span>
                          <strong className="text-sm font-extrabold text-[#08090B] tabular-nums">
                            {formatINR(wh.yearlyChargePerTonINR)}/yr
                          </strong>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#3D4A40]">
                        <span>
                          <strong>Crops:</strong> {wh.supportedCrops.join(', ')}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Phone className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
                          {wh.contactPerson} ({wh.contactPhone})
                        </span>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>

            {/* Right: Warehouse Details Screen & Working Enquiry Form */}
            <div className="space-y-6 lg:col-span-5">
              <Card padding="lg" className="rounded-[24px] border-2 border-[#08090B] bg-white">
                <div className="border-b border-[#08090B]/10 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold tracking-wider text-[#B45309] uppercase">
                      Warehouse Details &amp; Enquiry
                    </span>
                    <Badge tone="neutral">No Online Booking</Badge>
                  </div>
                  <h2 className="font-display mt-1.5 text-xl font-extrabold text-[#08090B]">
                    {selectedWarehouse.name}
                  </h2>
                  <p className="text-xs text-[#637166]">
                    {selectedWarehouse.address} • {selectedWarehouse.distanceKm} km from center
                  </p>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-2xl bg-[#D9E8E7]/50 p-3.5">
                    <p className="font-bold text-[#08090B]">Facility Highlights</p>
                    <ul className="mt-1.5 space-y-1 text-[#08090B]/85">
                      {selectedWarehouse.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#08090B]/10 bg-[#FAF8F3] px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <User className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
                      Manager: {selectedWarehouse.contactPerson}
                    </span>
                    <a
                      href={`tel:${selectedWarehouse.contactPhone.replace(/\s+/g, '')}`}
                      className="font-extrabold text-[#163828] underline"
                    >
                      {selectedWarehouse.contactPhone}
                    </a>
                  </div>
                </div>

                {/* Working Storage Enquiry Form */}
                <form
                  ref={enquiryFormRef}
                  onSubmit={handleEnquirySubmit}
                  noValidate
                  className="mt-5 space-y-3.5 border-t border-[#08090B]/10 pt-4"
                >
                  <h3 className="font-display text-base font-extrabold text-[#08090B]">
                    {isHi ? 'भंडारण पूछताछ भेजें (Send Enquiry)' : 'Send Storage Enquiry'}
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enq-name" className="block text-xs font-semibold text-[#3D4A40]">
                        Your Name <span className="text-[#CC5500]">*</span>
                      </label>
                      <input
                        id="enq-name"
                        type="text"
                        required
                        minLength={2}
                        data-error="enq-name-err"
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
                      />
                      <div
                        id="enq-name-err"
                        className="fd-error-msg mt-1 hidden items-center gap-1 text-xs text-[#CC5500]"
                      >
                        <AlertCircle className="h-3 w-3" aria-hidden="true" />
                        <span>Enter your name.</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="enq-phone" className="block text-xs font-semibold text-[#3D4A40]">
                        Mobile Phone <span className="text-[#CC5500]">*</span>
                      </label>
                      <input
                        id="enq-phone"
                        type="tel"
                        required
                        minLength={10}
                        data-error="enq-phone-err"
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        className="fd-input mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
                      />
                      <div
                        id="enq-phone-err"
                        className="fd-error-msg mt-1 hidden items-center gap-1 text-xs text-[#CC5500]"
                      >
                        <AlertCircle className="h-3 w-3" aria-hidden="true" />
                        <span>Enter a valid phone number.</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="enq-crop" className="block text-xs font-semibold text-[#3D4A40]">
                        Crop
                      </label>
                      <input
                        id="enq-crop"
                        type="text"
                        required
                        value={enqCrop}
                        onChange={(e) => setEnqCrop(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-tons" className="block text-xs font-semibold text-[#3D4A40]">
                        Qty (Tons)
                      </label>
                      <input
                        id="enq-tons"
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={enqTons}
                        onChange={(e) => setEnqTons(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-months" className="block text-xs font-semibold text-[#3D4A40]">
                        Months
                      </label>
                      <input
                        id="enq-months"
                        type="number"
                        min={1}
                        max={12}
                        value={enqMonths}
                        onChange={(e) => setEnqMonths(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 px-3 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enq-notes" className="block text-xs font-semibold text-[#3D4A40]">
                      Message / Moisture Note
                    </label>
                    <textarea
                      id="enq-notes"
                      rows={2}
                      value={enqNotes}
                      onChange={(e) => setEnqNotes(e.target.value)}
                      placeholder="Ask about e-NWR loan, bag stacking, or crate availability..."
                      className="mt-1 w-full rounded-xl border border-[#08090B]/20 p-2.5 text-sm"
                    />
                  </div>

                  <div className="rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs text-[#3D4A40]">
                    Est. storage charge at sample rate:{' '}
                    <strong className="text-[#08090B] tabular-nums">
                      {formatINR(estMonthlyBill)}/month
                    </strong>{' '}
                    ({formatINR(estMonthlyBill * (Number(enqMonths) || 1))} for {enqMonths} mo)
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B] px-5 py-2.5 text-sm font-extrabold text-[#08090B]"
                  >
                    Submit Storage Enquiry (Demo)
                  </button>
                  <p className="text-center text-[11px] text-[#637166]">
                    No online payment or confirmed slot booking is performed in this prototype.
                  </p>
                </form>
              </Card>

              {/* Submitted Enquiries Log */}
              {warehouseEnquiries.length > 0 ? (
                <Card className="rounded-[24px]">
                  <h3 className="mb-3 font-display text-sm font-extrabold text-[#08090B] uppercase">
                    Your Saved Enquiries ({warehouseEnquiries.length})
                  </h3>
                  <ul className="space-y-2.5 text-xs">
                    {warehouseEnquiries.map((enq) => (
                      <li
                        key={enq.id}
                        className="rounded-xl border border-[#08090B]/10 bg-[#FAF8F3] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[#08090B]">{enq.warehouseName}</strong>
                          <Badge tone="emerald">{enq.status}</Badge>
                        </div>
                        <p className="mt-1 text-[#3D4A40]">
                          {enq.crop} • {enq.quantityTons} Tons • {enq.durationMonths} mo •{' '}
                          {enq.submittedAt}
                        </p>
                        {enq.notes ? (
                          <p className="mt-1 text-[11px] text-[#637166]">Note: {enq.notes}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: My Stored Lots & Input Stock */
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <h2 className="font-display text-lg font-extrabold text-[#08090B]">
              My Stored Produce Lots ({warehouseLots.length})
            </h2>
            {warehouseLots.map((lot) => (
              <Card key={lot.id} className="rounded-[22px]">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="forest">{lot.storageType}</Badge>
                      <Badge
                        tone={
                          lot.spoilageRisk === 'Low'
                            ? 'emerald'
                            : lot.spoilageRisk === 'Moderate'
                              ? 'amber'
                              : 'clay'
                        }
                      >
                        {lot.spoilageRisk} Spoilage Risk
                      </Badge>
                      {lot.enwrPledged ? <Badge tone="emerald">e-NWR Pledged</Badge> : null}
                    </div>
                    <h3 className="font-display mt-2 text-lg font-extrabold text-[#08090B]">
                      {lot.commodity} ({lot.variety}) — {lot.quantityQuintals} qtl
                    </h3>
                    <p className="text-xs text-[#637166]">
                      {lot.storageName} • Stored since {formatShortDate(lot.storedSince)}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xl font-extrabold text-[#08090B] tabular-nums">
                      {formatINR(lot.estimatedValueINR)}
                    </p>
                    <p className="text-xs font-semibold text-[#B45309]">
                      Safe hold: {lot.safeHoldDaysLeft} days left
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F3] p-3 text-xs">
                  <span>
                    Moisture: <strong>{lot.moisturePercent}%</strong> (Target ≤
                    {lot.targetMoisturePercent}%) • Temp: <strong>{lot.tempCelsius}°C</strong>
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toggleEnwrPledge(lot.id)}
                  >
                    {lot.enwrPledged ? 'Release e-NWR' : 'Mark e-NWR Pledge'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="min-w-0 rounded-[24px] lg:col-span-5">
            <h3 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold text-[#08090B]">
              <Package className="h-4.5 w-4.5" aria-hidden="true" />
              <span>On-Farm Input Stock</span>
            </h3>
            <ul className="space-y-2.5">
              {inputStock.map((item) => {
                const low = item.quantityRemaining <= item.reorderThreshold;
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#08090B]/10 bg-[#FAF8F3] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#08090B]">{item.name}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-[#637166]">{item.category}</span>
                        {low ? <Badge tone="clay">Low Stock</Badge> : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => updateInputStockQty(item.id, -1)}
                        className="h-8 w-8 cursor-pointer rounded-lg border border-[#08090B]/20 bg-white font-bold"
                      >
                        -
                      </button>
                      <span className="min-w-[60px] text-center text-xs font-bold tabular-nums">
                        {item.quantityRemaining} {item.unit}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => updateInputStockQty(item.id, 1)}
                        className="h-8 w-8 cursor-pointer rounded-lg border border-[#08090B]/20 bg-white font-bold"
                      >
                        +
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
};
