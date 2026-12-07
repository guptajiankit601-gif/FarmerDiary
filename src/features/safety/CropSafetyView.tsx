import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookPlus,
  CheckCircle2,
  CloudRain,
  CloudSun,
  Droplets,
  FlaskConical,
  HelpCircle,
  Info,
  Leaf,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  Upload,
  Wind,
  X,
} from 'lucide-react';
import { DISEASE_CASES } from '@/data/diseaseDatabase';
import { MANDI_CROPS } from '@/data/indianStatesAndMandis';
import { WEATHER_BY_DISTRICT } from '@/data/weatherForecastData';
import { DiseaseCase } from '@/data/types';
import { useFarmer } from '@/context/FarmerContext';
import { Badge, Button, Card, PageHeader, StatCard } from '@/components/ui/Primitives';
import { CropIllustration } from '@/assets/CropIllustration';
import { WeatherRainTempChart } from '@/components/charts/FarmCharts';

interface CropSafetyViewProps {
  initialTab?: 'disease' | 'weather';
}

function buildSampleLeafDataUrl(crop: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300">
    <rect width="520" height="300" fill="#F2F7F4"/>
    <path d="M130 245 C155 125, 255 60, 405 55 C395 180, 295 250, 130 245 Z" fill="#4ADE80" stroke="#166534" stroke-width="4"/>
    <path d="M130 245 C225 185, 305 125, 395 65" stroke="#166534" stroke-width="3.5" fill="none"/>
    <circle cx="235" cy="155" r="14" fill="#92400E" opacity="0.82"/>
    <circle cx="245" cy="152" r="20" fill="none" stroke="#F59E0B" stroke-width="3" stroke-dasharray="4 3"/>
    <circle cx="290" cy="122" r="10" fill="#92400E" opacity="0.78"/>
    <circle cx="195" cy="192" r="9" fill="#B45309" opacity="0.75"/>
    <rect x="18" y="18" width="220" height="34" rx="17" fill="#163828"/>
    <text x="128" y="40" text-anchor="middle" fill="#CDF22B" font-family="sans-serif" font-size="13" font-weight="bold">Sample ${crop}: ${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CropSafetyView: React.FC<CropSafetyViewProps> = ({
  initialTab = 'disease',
}) => {
  const {
    activeFarmer,
    plots,
    diseaseScans,
    selectedDistrict,
    setSelectedDistrict,
    addDiseaseScan,
    addDiaryEntry,
    showToast,
  } = useFarmer();

  const isHi = activeFarmer.language !== 'EN';
  const [activeTab, setActiveTab] = useState<'disease' | 'weather'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Tab 1: Disease Detection State
  const [selectedCrop, setSelectedCrop] = useState<string>('Onion');
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [diagnosisResult, setDiagnosisResult] = useState<DiseaseCase | null>(null);
  const [forceLowConfidenceSample, setForceLowConfidenceSample] = useState(false);

  const weather = WEATHER_BY_DISTRICT[selectedDistrict] ?? WEATHER_BY_DISTRICT.Nashik;
  const districts = Object.keys(WEATHER_BY_DISTRICT);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file (JPG, PNG, WebP).');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setImageName(file.name);
    setForceLowConfidenceSample(
      file.name.toLowerCase().includes('blur') || file.name.toLowerCase().includes('unclear'),
    );
    setDiagnosisResult(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleLoadSampleImage = (cropKey: string, lowConf = false) => {
    setSelectedCrop(cropKey);
    setForceLowConfidenceSample(lowConf);
    const label = lowConf ? 'Unclear Leaf Sample' : 'Field Leaf Sample';
    setPreviewUrl(buildSampleLeafDataUrl(cropKey, label));
    setImageName(lowConf ? `${cropKey.toLowerCase()}_unclear_leaf.svg` : `${cropKey.toLowerCase()}_sample_leaf.svg`);
    setDiagnosisResult(null);
  };

  const handleClearImage = () => {
    setPreviewUrl(null);
    setImageName('');
    setDiagnosisResult(null);
    setForceLowConfidenceSample(false);
  };

  const handleAnalyze = () => {
    if (!previewUrl) {
      showToast(
        isHi
          ? 'कृपया पहले पत्ती की फोटो अपलोड करें या नमूना फोटो चुनें।'
          : 'Please upload a leaf image or load a sample photo first.',
      );
      return;
    }

    let matched =
      DISEASE_CASES.find((d) => d.crop.toLowerCase() === selectedCrop.toLowerCase()) ??
      DISEASE_CASES[0];

    if (forceLowConfidenceSample) {
      const lowConfCase =
        DISEASE_CASES.find(
          (d) =>
            d.crop.toLowerCase() === selectedCrop.toLowerCase() &&
            d.confidenceLevel === 'Low',
        ) ?? {
          ...matched,
          confidenceLevel: 'Low' as const,
          confidencePercent: 48,
          diseaseName: `Uncertain ${matched.crop} Stress / Possible ${matched.diseaseName.split('(')[0].trim()}`,
          immediateAction:
            'Image lighting or symptom pattern has low visual certainty. Do not spray heavy chemicals before consulting your local KVK.',
        };
      matched = lowConfCase;
    }

    setDiagnosisResult(matched);
    addDiseaseScan({
      crop: matched.crop,
      diseaseName: matched.diseaseName,
      severity: matched.severity,
      confidencePercent: matched.confidencePercent,
      imageLabel: imageName || `${selectedCrop} sample`,
      loggedToDiary: false,
    });
    showToast(
      isHi
        ? `नमूना विश्लेषण पूरा: ${matched.diseaseName}`
        : `Simulated check complete: ${matched.diseaseName}`,
    );
  };

  const handleLogToDiary = () => {
    if (!diagnosisResult) return;
    const matchingPlot =
      plots.find((p) => diagnosisResult.crop.toLowerCase().includes(p.crop.toLowerCase())) ??
      plots[0];

    addDiaryEntry({
      date: new Date().toISOString().slice(0, 10),
      plotId: matchingPlot?.id ?? 'plot_general',
      plotName: matchingPlot?.name ?? 'General Farm',
      crop: matchingPlot?.crop ?? diagnosisResult.crop,
      season: matchingPlot?.season ?? 'Rabi',
      category: 'Pesticides',
      title: `Crop Care: ${diagnosisResult.diseaseName.split('(')[0].trim()}`,
      notes: `${diagnosisResult.chemicalTreatment} | Organic: ${diagnosisResult.organicTreatment}`,
      amountINR: 1200,
      flow: 'expense',
      quantityLabel: `PHI ${diagnosisResult.preHarvestIntervalDays} days`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isHi ? 'फसल सुरक्षा व मौसम सलाह केंद्र' : 'Crop Safety & Weather Center'}
        title={isHi ? 'फसल सुरक्षा (रोग जांच व मौसम सलाह)' : 'FARMERDIARY Crop Safety'}
        subtitle={
          isHi
            ? 'पत्ती की फोटो से संभावित रोग व उपचार समझें और ज़िले के मौसम के अनुसार सुरक्षित स्प्रे समय चुनें।'
            : 'Inspect crop leaf symptoms with simulated prototype diagnostics and plan safe sprays using district weather advisories.'
        }
      />

      {/* Two-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Crop Safety Modules"
        className="inline-flex w-full max-w-lg rounded-full border border-[#08090B]/15 bg-white p-1.5 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'disease'}
          onClick={() => setActiveTab('disease')}
          className={`flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'disease'
              ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]'
              : 'text-[#08090B]/70 hover:text-[#08090B]'
          }`}
        >
          <ScanSearch className="h-4 w-4" aria-hidden="true" />
          <span>{isHi ? '1. रोग पहचान (Disease)' : '1. Disease Detection'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'weather'}
          onClick={() => setActiveTab('weather')}
          className={`flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'weather'
              ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]'
              : 'text-[#08090B]/70 hover:text-[#08090B]'
          }`}
        >
          <CloudSun className="h-4 w-4" aria-hidden="true" />
          <span>{isHi ? '2. मौसम सलाह (Weather)' : '2. Weather Advisory'}</span>
        </button>
      </div>

      {/* ============================================================
          TAB 1: DISEASE DETECTION
         ============================================================ */}
      {activeTab === 'disease' ? (
        <div role="tabpanel" aria-label="Disease Detection" className="space-y-6">
          {/* Honest Prototype Simulation Disclosure */}
          <div
            role="note"
            className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/65 px-4 py-3 text-xs text-[#08090B]"
          >
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#163828]" aria-hidden="true" />
              <p>
                <strong>Simulated Prototype Result Notice:</strong> This tool demonstrates an
                interactive crop-care workflow using local reference profiles—it is{' '}
                <strong>not</strong> a live computer-vision AI or laboratory pathology test.
                Always verify before spraying.
              </p>
            </div>
            <span className="rounded-full border border-[#08090B]/20 bg-white px-3 py-1 font-bold whitespace-nowrap">
              Simulated Demo Check
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Upload, Drag & Drop, Crop Selection, Analyze Button */}
            <Card className="space-y-5 rounded-[24px] lg:col-span-5">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#08090B]">
                  {isHi ? 'फसल चुनें व पत्ती फोटो अपलोड करें' : 'Upload Leaf Photo & Select Crop'}
                </h2>
                <p className="mt-0.5 text-xs text-[#637166]">
                  Drag and drop an image or pick from your device, then click Analyze.
                </p>
              </div>

              <div>
                <label
                  htmlFor="safety-crop-select"
                  className="block text-xs font-bold text-[#08090B]/75 uppercase"
                >
                  {isHi ? 'फसल चुनें (Select Crop)' : 'Select Crop'}
                </label>
                <select
                  id="safety-crop-select"
                  value={selectedCrop}
                  onChange={(e) => {
                    setSelectedCrop(e.target.value);
                    setDiagnosisResult(null);
                  }}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm font-bold text-[#08090B]"
                >
                  {MANDI_CROPS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {isHi ? `${c.hindi} (${c.key})` : `${c.key} (${c.hindi})`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop + File Input */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`relative rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-[#08090B] bg-[#CDF22B]/30'
                    : 'border-[#A8C9C8] bg-[#FAF8F3]'
                }`}
              >
                {previewUrl ? (
                  <div className="space-y-3">
                    <div className="relative mx-auto overflow-hidden rounded-xl border border-[#08090B]/15 bg-white">
                      <img
                        src={previewUrl}
                        alt={`Uploaded preview for ${selectedCrop}: ${imageName}`}
                        className="mx-auto max-h-52 w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleClearImage}
                        aria-label="Remove uploaded image"
                        className="absolute top-2 right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#08090B]/20 bg-white text-[#08090B] shadow-sm hover:bg-[#FEE2E2]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="truncate text-xs font-semibold text-[#3D4A40]">{imageName}</p>
                  </div>
                ) : (
                  <label
                    htmlFor="disease-file-input"
                    className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2"
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
                      <Upload className="h-5 w-5 text-[#08090B]" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold text-[#08090B]">
                      {isHi
                        ? 'फोटो यहाँ खींचें या क्लिक करके चुनें'
                        : 'Drag & drop leaf image here, or click to browse'}
                    </span>
                    <span className="text-xs text-[#637166]">JPG, PNG, WebP supported</span>
                  </label>
                )}

                <input
                  id="disease-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageFile(file);
                  }}
                  className="sr-only"
                />
              </div>

              {/* Quick Demo Sample Buttons (High & Low Confidence Testing) */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-[#637166] uppercase">
                  Quick Prototype Sample Images
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadSampleImage(selectedCrop, false)}
                    className="min-h-[36px] cursor-pointer rounded-full border border-[#08090B]/15 bg-white px-3 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]"
                  >
                    Load {selectedCrop} Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadSampleImage('Soybean', true)}
                    className="min-h-[36px] cursor-pointer rounded-full border border-[#CC5500]/35 bg-[#FFF7ED] px-3 text-xs font-bold text-[#9A3412] hover:bg-[#FFEDD5]"
                  >
                    Load Low-Confidence Sample
                  </button>
                </div>
              </div>

              {/* Analyze Button */}
              <button
                type="button"
                onClick={handleAnalyze}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#CDF22B] px-6 py-3 text-sm font-extrabold text-[#08090B] transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                <ScanSearch className="h-4.5 w-4.5" aria-hidden="true" />
                <span>
                  {isHi
                    ? 'पत्ती की जांच करें (Analyze Sample)'
                    : 'Analyze Leaf Sample'}
                </span>
              </button>
            </Card>

            {/* Right: Interactive Simulated Diagnosis Result */}
            <div className="space-y-6 lg:col-span-7">
              {diagnosisResult ? (
                <Card padding="lg" className="rounded-[24px]">
                  {/* Low Confidence KVK Alert Banner */}
                  {diagnosisResult.confidenceLevel === 'Low' ? (
                    <div
                      role="alert"
                      className="mb-5 rounded-2xl border-2 border-[#CC5500] bg-[#FFF7ED] p-4"
                    >
                      <div className="flex items-start gap-3">
                        <HelpCircle
                          className="mt-0.5 h-6 w-6 shrink-0 text-[#CC5500]"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="text-sm font-extrabold text-[#9A3412]">
                            Low Confidence ({diagnosisResult.confidencePercent}%) — Consult Your
                            Nearest KVK or Agricultural Expert
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#7C2D12]">
                            The uploaded sample shows overlapping stress/symptom patterns. Do not
                            apply strong chemical sprays solely from this simulated preview. Show a
                            fresh leaf sample to your district{' '}
                            <strong>Krishi Vigyan Kendra (KVK)</strong> or call the free Kisan Call
                            Centre:
                          </p>
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#9A3412]">
                            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                            Kisan Call Centre: 1800-180-1551
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#08090B]/10 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">Simulated Result</Badge>
                        <Badge
                          tone={
                            diagnosisResult.confidenceLevel === 'High'
                              ? 'emerald'
                              : diagnosisResult.confidenceLevel === 'Medium'
                                ? 'amber'
                                : 'clay'
                          }
                        >
                          Confidence: {diagnosisResult.confidenceLevel} (
                          {diagnosisResult.confidencePercent}%)
                        </Badge>
                        <Badge tone={diagnosisResult.severity === 'High' ? 'clay' : 'amber'}>
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          {diagnosisResult.severity} Severity
                        </Badge>
                      </div>
                      <h3 className="font-display mt-2.5 text-xl font-extrabold text-[#08090B]">
                        {diagnosisResult.diseaseName}
                      </h3>
                      <p className="text-sm font-semibold text-[#B45309]">
                        {diagnosisResult.crop} • {diagnosisResult.localName}
                      </p>
                    </div>

                    <Button variant="amber" size="sm" onClick={handleLogToDiary}>
                      <BookPlus className="h-4 w-4" aria-hidden="true" />
                      <span>Log Care to Diary</span>
                    </Button>
                  </div>

                  <div className="mt-5 space-y-5">
                    {/* Symptoms & Possible Causes */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-4">
                        <h4 className="text-xs font-extrabold tracking-wider text-[#08090B]/70 uppercase">
                          Symptoms (लक्षण)
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#08090B]">
                          {diagnosisResult.symptoms.map((sym) => (
                            <li key={sym} className="flex items-start gap-2">
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                                aria-hidden="true"
                              />
                              <span>{sym}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-4">
                        <h4 className="text-xs font-extrabold tracking-wider text-[#08090B]/70 uppercase">
                          Possible Causes (संभावित कारण)
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#08090B]">
                          {diagnosisResult.possibleCauses.map((cause) => (
                            <li key={cause} className="flex items-start gap-2">
                              <AlertTriangle
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]"
                                aria-hidden="true"
                              />
                              <span>{cause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Organic vs Chemical Treatment */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                        <h4 className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#166534] uppercase">
                          <Leaf className="h-4 w-4" aria-hidden="true" />
                          Organic Treatment Options (जैविक उपचार)
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed text-[#08090B]">
                          {diagnosisResult.organicTreatment}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-4">
                        <h4 className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9A3412] uppercase">
                          <FlaskConical className="h-4 w-4" aria-hidden="true" />
                          Chemical Treatment Info (रासायनिक जानकारी)
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed text-[#08090B]">
                          {diagnosisResult.chemicalTreatment}
                        </p>
                        <p className="mt-2 text-[11px] font-bold text-[#9A3412]">
                          Safe Pre-Harvest Interval (PHI): {diagnosisResult.preHarvestIntervalDays}{' '}
                          days before harvest
                        </p>
                      </div>
                    </div>

                    {/* Prevention Guidance */}
                    <div className="rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/45 p-4">
                      <h4 className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#08090B] uppercase">
                        <ShieldCheck className="h-4 w-4 text-[#163828]" aria-hidden="true" />
                        Prevention Guidance (रोकथाम के उपाय)
                      </h4>
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#08090B]/85">
                        {diagnosisResult.preventionGuidance.map((step) => (
                          <li key={step}>• {step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card padding="lg" className="flex min-h-[340px] flex-col items-center justify-center rounded-[24px] text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7]">
                    <ScanSearch className="h-6 w-6 text-[#08090B]" aria-hidden="true" />
                  </span>
                  <h3 className="font-display mt-4 text-lg font-extrabold text-[#08090B]">
                    {previewUrl
                      ? isHi
                        ? 'फोटो तैयार है — अब "पत्ती की जांच करें" दबाएँ'
                        : 'Image ready — click "Analyze Leaf Sample"'
                      : isHi
                        ? 'शुरू करने के लिए पत्ती की फोटो अपलोड करें'
                        : 'Upload or load a leaf sample to view simulated guidance'}
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#637166]">
                    You will see possible disease signs, causes, confidence level (with KVK
                    escalation when low), organic &amp; chemical options, and prevention steps.
                  </p>
                </Card>
              )}

              {diseaseScans.length > 0 ? (
                <Card className="rounded-[24px]">
                  <h3 className="mb-2.5 text-xs font-extrabold tracking-wider text-[#08090B]/70 uppercase">
                    Recent Prototype Checks ({diseaseScans.length})
                  </h3>
                  <ul className="space-y-2 text-xs">
                    {diseaseScans.slice(0, 3).map((scan) => (
                      <li
                        key={scan.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F3] px-3 py-2"
                      >
                        <span className="font-semibold text-[#08090B]">
                          {scan.imageLabel} → {scan.diseaseName}
                        </span>
                        <span className="text-[#637166]">
                          {scan.confidencePercent}% • {scan.scannedAt}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* ============================================================
          TAB 2: WEATHER ADVISORY
         ============================================================ */}
      {activeTab === 'weather' ? (
        <div role="tabpanel" aria-label="Weather Advisory" className="space-y-6">
          {/* Consistent Demo Weather Header & District Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/65 px-4 py-3 text-xs text-[#08090B]">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-[#163828]" aria-hidden="true" />
              <span>
                <strong>{weather.updatedAtLabel}</strong> — Consistent demo forecast for{' '}
                {weather.district}, {weather.state}.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="safety-weather-district" className="font-bold uppercase">
                District:
              </label>
              <select
                id="safety-weather-district"
                value={weather.district}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="h-10 rounded-xl border border-[#08090B]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#08090B]"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}, {WEATHER_BY_DISTRICT[d].state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Clear Weather Alert */}
          {weather.alertBanner ? (
            <Card
              className={`rounded-[22px] ${
                weather.alertBanner.level === 'warning'
                  ? 'border-[#CC5500] bg-[#FFF7ED]'
                  : 'border-[#F59E0B] bg-[#FFFBEB]'
              }`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    weather.alertBanner.level === 'warning'
                      ? 'text-[#CC5500]'
                      : 'text-[#B45309]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-extrabold text-[#08090B]">
                    {weather.alertBanner.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#3D4A40]">{weather.alertBanner.message}</p>
                </div>
              </div>
            </Card>
          ) : null}

          {/* Current Weather Card (Temperature, Humidity, Wind, Rain Probability) */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={isHi ? 'वर्तमान तापमान (Temp)' : 'Temperature'}
              value={`${weather.currentTempC}°C`}
              subtext={`Feels like ${weather.feelsLikeC}°C • UV Index ${weather.uvIndex}`}
              icon={Thermometer}
              tone="amber"
            />
            <StatCard
              label={isHi ? 'हवा में नमी (Humidity)' : 'Humidity'}
              value={`${weather.humidityPercent}%`}
              subtext={`Soil status: ${weather.soilMoistureLabel}`}
              icon={Droplets}
              tone="forest"
            />
            <StatCard
              label={isHi ? 'हवा की गति (Wind)' : 'Wind Speed'}
              value={`${weather.windKmh} km/h`}
              subtext={weather.windKmh <= 12 ? 'Safe for foliar spray' : 'Drift caution'}
              icon={Wind}
              tone={weather.windKmh <= 12 ? 'emerald' : 'clay'}
            />
            <StatCard
              label={isHi ? 'बारिश की संभावना (Rain Prob.)' : 'Rain Probability'}
              value={`${weather.rainProbTodayPercent}%`}
              subtext={`${weather.district} today • Demo forecast`}
              icon={CloudRain}
              tone={weather.rainProbTodayPercent >= 40 ? 'clay' : 'emerald'}
            />
          </div>

          {/* 7-Day Visual Chart + 7-Day Sample Forecast */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="rounded-[24px] lg:col-span-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#08090B]">
                    7-Day Temperature &amp; Rain Probability Chart
                  </h3>
                  <p className="text-xs text-[#637166]">
                    Plan spray passes and sun-drying windows ahead of showers.
                  </p>
                </div>
                <Badge tone="neutral">Sample 7d Data</Badge>
              </div>
              <WeatherRainTempChart data={weather.forecast7d} height={265} />
            </Card>

            <Card className="rounded-[24px] lg:col-span-6">
              <h3 className="mb-3 font-display text-base font-extrabold text-[#08090B]">
                Seven-Day Sample Forecast ({weather.district})
              </h3>
              <ul className="space-y-2">
                {weather.forecast7d.map((d) => (
                  <li
                    key={d.dateLabel}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#08090B]/10 bg-[#FAF8F3] px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="min-w-[115px]">
                      <span className="font-extrabold text-[#08090B]">{d.day}</span>{' '}
                      <span className="text-xs text-[#637166]">{d.dateLabel}</span>
                      <p className="text-xs text-[#3D4A40]">{d.condition}</p>
                    </div>
                    <div className="text-xs font-semibold text-[#3D4A40] tabular-nums">
                      {d.minTempC}°/{d.maxTempC}°C • Rain {d.rainProbPercent}% • Wind {d.windKmh} km/h
                    </div>
                    <Badge
                      tone={
                        d.sprayRating === 'Good'
                          ? 'emerald'
                          : d.sprayRating === 'Moderate'
                            ? 'amber'
                            : 'clay'
                      }
                    >
                      Spray: {d.sprayRating}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Crop-Wise Weather Advisory & Daily Farming Recommendations */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="rounded-[24px] lg:col-span-7">
              <h3 className="mb-3 font-display text-base font-extrabold text-[#08090B]">
                Crop-Wise Weather Advisory ({weather.district})
              </h3>
              <div className="space-y-3">
                {weather.cropAdvisories.map((item) => (
                  <div
                    key={item.crop}
                    className="flex items-start gap-3 rounded-2xl border border-[#08090B]/10 bg-[#FAF8F3] p-3.5"
                  >
                    <CropIllustration crop={item.crop} className="h-10 w-10 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-extrabold text-[#08090B]">
                          {isHi ? `${item.hindiName} (${item.crop})` : `${item.crop} (${item.hindiName})`}
                        </h4>
                        <Badge
                          tone={
                            item.riskLevel === 'Low'
                              ? 'emerald'
                              : item.riskLevel === 'Moderate'
                                ? 'amber'
                                : 'clay'
                          }
                        >
                          {item.riskLevel} Weather Risk
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#3D4A40]">
                        {item.advisory}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="rounded-[24px] bg-[#D9E8E7]/45 lg:col-span-5">
              <h3 className="mb-3 font-display text-base font-extrabold text-[#08090B]">
                Daily Farming Recommendations
              </h3>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#08090B]">
                {weather.dailyRecommendations.map((rec) => (
                  <li
                    key={rec}
                    className="flex items-start gap-2.5 rounded-xl border border-[#08090B]/10 bg-white p-3 text-xs font-medium"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4">
                <p className="mb-2 text-xs font-bold text-[#08090B]/70 uppercase">
                  Today&apos;s Hourly Spray Windows
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {weather.hourlySpraySlots.slice(0, 4).map((slot) => (
                    <div
                      key={slot.hourLabel}
                      className="rounded-xl border border-[#08090B]/10 bg-white p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-[#08090B]">{slot.hourLabel}</span>
                        <Badge
                          tone={
                            slot.suitability === 'Optimal'
                              ? 'emerald'
                              : slot.suitability === 'Caution'
                                ? 'amber'
                                : 'clay'
                          }
                        >
                          {slot.suitability}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-[#637166]">
                        {slot.windKmh} km/h • {slot.rainProbPercent}% rain
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
};
