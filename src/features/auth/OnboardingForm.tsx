import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Sprout } from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';
import { useFormAccessibilitySync } from '@/hooks/useFormValidation';
import { INDIAN_STATES_DISTRICTS } from '@/data/indianStatesAndMandis';
import { FarmingType, LanguageCode } from '@/data/types';

const PRIMARY_CROP_CHOICES = [
  { value: 'Wheat', label: 'गेहूँ (Wheat)' },
  { value: 'Onion', label: 'प्याज (Onion)' },
  { value: 'Tomato', label: 'टमाटर (Tomato)' },
  { value: 'Soybean', label: 'सोयाबीन (Soybean)' },
  { value: 'Basmati Paddy', label: 'धान (Paddy)' },
  { value: 'Cotton', label: 'कपास (Cotton)' },
  { value: 'Dry Chilli', label: 'मिर्च (Chilli)' },
  { value: 'Chickpea', label: 'चना (Gram)' },
];

const FARMING_TYPES: FarmingType[] = [
  'Irrigated (सिंचित)',
  'Rainfed (वर्षा आधारित)',
  'Mixed (मिश्रित)',
  'Organic (जैविक)',
  'Protected / Polyhouse',
];

export const OnboardingForm: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAccessibilitySync(formRef);

  const navigate = useNavigate();
  const { activeFarmer, completeOnboarding } = useFarmer();

  const states = Object.keys(INDIAN_STATES_DISTRICTS);
  const initialState = states.includes(activeFarmer.state) ? activeFarmer.state : 'Maharashtra';
  const initialDistricts = INDIAN_STATES_DISTRICTS[initialState] ?? ['Nashik'];

  const [name, setName] = useState(activeFarmer.name);
  const [stateName, setStateName] = useState(initialState);
  const [district, setDistrict] = useState(
    initialDistricts.includes(activeFarmer.district)
      ? activeFarmer.district
      : initialDistricts[0],
  );
  const [village, setVillage] = useState(activeFarmer.village);
  const [language, setLanguage] = useState<LanguageCode>(activeFarmer.language);
  const [farmingType, setFarmingType] = useState<FarmingType>(
    activeFarmer.farmingType ?? 'Irrigated (सिंचित)',
  );
  const [primaryCrops, setPrimaryCrops] = useState<string[]>(
    activeFarmer.primaryCrops.length ? activeFarmer.primaryCrops : ['Wheat', 'Onion'],
  );
  const [totalAcres, setTotalAcres] = useState(String(activeFarmer.totalAcres || 4));

  const districtsForState = INDIAN_STATES_DISTRICTS[stateName] ?? ['Nashik'];

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const list = INDIAN_STATES_DISTRICTS[nextState] ?? [];
    if (list.length > 0) setDistrict(list[0]);
  };

  const toggleCrop = (cropValue: string) => {
    setPrimaryCrops((prev) =>
      prev.includes(cropValue)
        ? prev.length > 1
          ? prev.filter((c) => c !== cropValue)
          : prev
        : [...prev, cropValue],
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    completeOnboarding({
      name,
      state: stateName,
      district,
      village,
      language,
      farmingType,
      primaryCrops,
      totalAcres: Number(totalAcres) || 2,
    });

    navigate('/app');
  };

  return (
    <div className="glass-solid-frost w-full max-w-2xl rounded-[28px] p-6 sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#08090B]/10 pb-5">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#08090B]/65 uppercase">
            Farm Profile Setup • खेत परिचय
          </p>
          <h1 className="font-display mt-1 text-2xl font-extrabold text-[#08090B] sm:text-3xl">
            अपने खेत की जानकारी जोड़ें
          </h1>
          <p className="mt-1 text-sm text-[#08090B]/70">
            इससे आपको अपने ज़िले की मंडी, मौसम और फसल के अनुसार सटीक सलाह मिलेगी।
          </p>
        </div>
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
          <Sprout className="h-5 w-5 text-[#08090B]" aria-hidden="true" />
        </span>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="onb-name" className="block text-sm font-semibold text-[#08090B]">
              किसान का नाम / Farmer Name <span aria-hidden="true" className="text-[#CC5500]">*</span>
            </label>
            <input
              id="onb-name"
              name="farmerName"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              data-error="onb-name-error"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5"
            />
            <div
              id="onb-name-error"
              className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Enter farmer name.</span>
            </div>
          </div>

          <div>
            <label htmlFor="onb-lang" className="block text-sm font-semibold text-[#08090B]">
              पसंदीदा भाषा / Preferred Language
            </label>
            <select
              id="onb-lang"
              name="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 font-semibold"
            >
              <option value="HI">हिन्दी (Hindi)</option>
              <option value="EN">English</option>
              <option value="MR">मराठी (Marathi)</option>
            </select>
          </div>
        </div>

        {/* State, District, Village */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="onb-state" className="block text-sm font-semibold text-[#08090B]">
              राज्य / State
            </label>
            <select
              id="onb-state"
              name="state"
              value={stateName}
              onChange={(e) => handleStateChange(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="onb-district" className="block text-sm font-semibold text-[#08090B]">
              ज़िला / District
            </label>
            <select
              id="onb-district"
              name="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5"
            >
              {districtsForState.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="onb-village" className="block text-sm font-semibold text-[#08090B]">
              गाँव / Village <span aria-hidden="true" className="text-[#CC5500]">*</span>
            </label>
            <input
              id="onb-village"
              name="village"
              type="text"
              required
              data-error="onb-village-error"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. निफाड / Niphad"
              className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5"
            />
            <div
              id="onb-village-error"
              className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Enter your village or block name.</span>
            </div>
          </div>
        </div>

        {/* Farming Type & Total Farmland */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="onb-farming-type" className="block text-sm font-semibold text-[#08090B]">
              खेती का प्रकार / Farming Type
            </label>
            <select
              id="onb-farming-type"
              name="farmingType"
              value={farmingType}
              onChange={(e) => setFarmingType(e.target.value as FarmingType)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5"
            >
              {FARMING_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="onb-acres" className="block text-sm font-semibold text-[#08090B]">
              कुल भूमि (एकड़ में) / Total Farmland (Acres){' '}
              <span aria-hidden="true" className="text-[#CC5500]">*</span>
            </label>
            <input
              id="onb-acres"
              name="totalAcres"
              type="number"
              required
              min={0.5}
              max={500}
              step={0.5}
              data-error="onb-acres-error"
              value={totalAcres}
              onChange={(e) => setTotalAcres(e.target.value)}
              className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 tabular-nums"
            />
            <div
              id="onb-acres-error"
              className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Enter total farmland (at least 0.5 acres).</span>
            </div>
          </div>
        </div>

        {/* Primary Crops */}
        <fieldset>
          <legend className="text-sm font-semibold text-[#08090B]">
            मुख्य फसलें / Primary Crops (एक या अधिक चुनें)
          </legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {PRIMARY_CROP_CHOICES.map((crop) => {
              const checked = primaryCrops.includes(crop.value);
              return (
                <label
                  key={crop.value}
                  className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    checked
                      ? 'border-[#08090B] bg-[#D9E8E7] text-[#08090B]'
                      : 'border-[#08090B]/15 bg-white text-[#08090B]/75 hover:border-[#08090B]/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCrop(crop.value)}
                    className="h-4 w-4 accent-[#163828]"
                  />
                  <span>{crop.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#08090B]/10 pt-4">
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold text-[#08090B]/70 hover:text-[#08090B]"
          >
            बाद में भरें / Skip to Dashboard
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#CDF22B] px-7 py-3 text-sm font-bold text-[#08090B] transition-transform hover:-translate-y-0.5 sm:text-base"
          >
            <span>मेरा डैशबोर्ड तैयार करें / Save &amp; Open Dashboard</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
};
