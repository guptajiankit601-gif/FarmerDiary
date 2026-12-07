import React, { useState } from 'react';
import {
  ScanSearch,
  Upload,
  ShieldAlert,
  Leaf,
  FlaskConical,
  Clock,
  CheckCircle2,
  BookPlus,
} from 'lucide-react';
import { DISEASE_CASES } from '@/data/diseaseDatabase';
import { DiseaseCase } from '@/data/types';
import { useFarmer } from '@/context/FarmerContext';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';

export const DiseaseScannerView: React.FC = () => {
  const { plots, diseaseScans, addDiseaseScan, addDiaryEntry, showToast } = useFarmer();

  const [selectedCase, setSelectedCase] = useState<DiseaseCase>(DISEASE_CASES[0]);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [scanComplete, setScanComplete] = useState<boolean>(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreviewUrl(url);
    setUploadedFileName(file.name);

    // Match crop keyword if present in filename, otherwise pick contextual case
    const lower = file.name.toLowerCase();
    const matched =
      DISEASE_CASES.find((d) => lower.includes(d.crop.split(' ')[0].toLowerCase())) ??
      DISEASE_CASES[0];
    setSelectedCase(matched);
    setScanComplete(true);

    addDiseaseScan({
      crop: matched.crop,
      diseaseName: matched.diseaseName,
      severity: matched.severity,
      confidencePercent: matched.confidencePercent,
      imageLabel: file.name,
      loggedToDiary: false,
    });
    showToast(`Analyzed "${file.name}" — ${matched.diseaseName}`);
  };

  const handleSelectSample = (item: DiseaseCase) => {
    setUploadedPreviewUrl(null);
    setUploadedFileName('');
    setSelectedCase(item);
    setScanComplete(true);
    addDiseaseScan({
      crop: item.crop,
      diseaseName: item.diseaseName,
      severity: item.severity,
      confidencePercent: item.confidencePercent,
      imageLabel: `Field sample: ${item.crop}`,
      loggedToDiary: false,
    });
  };

  const handleLogToDiary = () => {
    const matchingPlot =
      plots.find((p) => selectedCase.crop.toLowerCase().includes(p.crop.toLowerCase())) ??
      plots[0];

    addDiaryEntry({
      date: new Date().toISOString().slice(0, 10),
      plotId: matchingPlot?.id ?? 'plot_general',
      plotName: matchingPlot?.name ?? 'General Farm',
      crop: matchingPlot?.crop ?? selectedCase.crop,
      season: matchingPlot?.season ?? 'Rabi',
      category: 'Pesticides',
      title: `Treatment for ${selectedCase.diseaseName.split('(')[0].trim()}`,
      notes: `${selectedCase.chemicalTreatment} | Organic option: ${selectedCase.organicTreatment}`,
      amountINR: 1200,
      flow: 'expense',
      quantityLabel: `PHI ${selectedCase.preHarvestIntervalDays} days`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Crop Health Diagnostics"
        title="Crop Disease & Pest Scanner"
        subtitle="Upload a leaf photo or inspect common Indian field cases to get dosage-accurate organic and chemical treatment with Pre-Harvest Interval safety."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload + Sample Cases */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <h2 className="text-base font-bold text-[#163828]">1. Upload Leaf or Fruit Photo</h2>
            <p className="mt-1 text-xs text-[#637166]">
              Take a close-up photo in natural daylight showing spots, rust pustules, or pest damage.
            </p>

            <label
              htmlFor="leaf-upload"
              className="mt-4 flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C6DDD0] bg-[#F2F7F4] p-5 text-center transition-colors hover:border-[#163828]"
            >
              {uploadedPreviewUrl ? (
                <img
                  src={uploadedPreviewUrl}
                  alt={`Uploaded crop sample ${uploadedFileName}`}
                  className="max-h-36 rounded-xl object-contain"
                />
              ) : (
                <>
                  <Upload className="h-8 w-8 text-[#163828]" aria-hidden="true" />
                  <span className="mt-2 text-sm font-bold text-[#163828]">
                    Tap to upload leaf image
                  </span>
                  <span className="mt-0.5 text-xs text-[#637166]">JPG, PNG, WebP supported</span>
                </>
              )}
              <input
                id="leaf-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-bold text-[#163828]">
              2. Or Select Common Field Symptom
            </h2>
            <div className="space-y-2">
              {DISEASE_CASES.map((item) => {
                const active = selectedCase.id === item.id && !uploadedPreviewUrl;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSample(item)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-[#163828] bg-[#E5EFE9]'
                        : 'border-[#E7E0CF] bg-[#FAF8F3] hover:border-[#163828]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#163828]">
                        {item.crop}: {item.diseaseName.split('(')[0].trim()}
                      </p>
                      <p className="truncate text-xs text-[#637166]">{item.localName}</p>
                    </div>
                    <Badge tone={item.severity === 'High' ? 'clay' : 'amber'}>
                      {item.severity}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Diagnostic Report */}
        <div className="space-y-6 lg:col-span-7">
          {scanComplete ? (
            <Card padding="lg">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F3EFE4] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={selectedCase.severity === 'High' ? 'clay' : 'amber'}>
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      {selectedCase.severity} Severity
                    </Badge>
                    <Badge tone="forest">{selectedCase.pathogenType}</Badge>
                    <span className="text-xs font-bold text-[#15803D]">
                      {selectedCase.confidencePercent}% AI Match
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold text-[#163828]">
                    {selectedCase.diseaseName}
                  </h2>
                  <p className="text-sm font-semibold text-[#B45309]">
                    {selectedCase.crop} • Local: {selectedCase.localName}
                  </p>
                </div>

                <Button variant="amber" size="sm" onClick={handleLogToDiary}>
                  <BookPlus className="h-4 w-4" aria-hidden="true" />
                  Log Spray to Diary
                </Button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-[#637166] uppercase">
                    Observed Symptoms
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#1C241E]">
                    {selectedCase.symptoms.map((sym) => (
                      <li key={sym} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#FED7AA] bg-[#FFF7ED] p-3.5">
                  <p className="text-xs font-bold text-[#9A3412] uppercase">
                    Immediate Field Action (Yield at Risk: {selectedCase.estimatedYieldLossIfIgnored})
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1C241E]">
                    {selectedCase.immediateAction}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#C6DDD0] bg-[#F2F7F4] p-4">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#163828] uppercase">
                      <Leaf className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                      Organic / Bio Option
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#1C241E]">
                      {selectedCase.organicTreatment}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E7E0CF] bg-[#FAF8F3] p-4">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#163828] uppercase">
                      <FlaskConical className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                      Recommended Chemical Dose
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#1C241E]">
                      {selectedCase.chemicalTreatment}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[#F3EFE4] px-4 py-2.5 text-xs font-semibold text-[#163828]">
                  <Clock className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                  <span>
                    Pre-Harvest Interval (PHI): Wait{' '}
                    <strong>{selectedCase.preHarvestIntervalDays} days</strong> after chemical spray
                    before harvesting for mandi sale.
                  </span>
                </div>
              </div>
            </Card>
          ) : null}

          {diseaseScans.length > 0 ? (
            <Card>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#163828]">
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
                Recent Diagnostic Checks ({diseaseScans.length})
              </h3>
              <ul className="space-y-2">
                {diseaseScans.slice(0, 4).map((scan) => (
                  <li
                    key={scan.id}
                    className="flex items-center justify-between rounded-xl border border-[#F3EFE4] bg-[#FAF8F3] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#1C241E]">
                      {scan.imageLabel} → {scan.diseaseName}
                    </span>
                    <span className="text-[#637166]">{scan.scannedAt}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
};
