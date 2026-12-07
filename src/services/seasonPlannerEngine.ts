import { SeasonName } from '@/data/types';

export type PlannerSoilType =
  | 'Black Cotton (Regur)'
  | 'Alluvial Loam'
  | 'Red Laterite'
  | 'Sandy Loam';

export type PlannerIrrigationType =
  | 'Drip + Borewell'
  | 'Canal + Tube Well'
  | 'Rainfed + Farm Pond'
  | 'Limited / Rainfed Only';

export interface SeasonPlannerInputs {
  state: string;
  district: string;
  landSizeAcres: number;
  soilType: PlannerSoilType;
  irrigation: PlannerIrrigationType;
  season: SeasonName;
  selectedCrops: string[];
}

export interface RiskFactorScore {
  key: 'weather' | 'water' | 'expense' | 'volatility' | 'cropRisk';
  labelEn: string;
  labelHi: string;
  score: number; // 0-100 (higher = higher risk)
  reason: string;
}

export interface CropSeasonEvaluation {
  crop: string;
  hindiName: string;
  idealSeasons: SeasonName[];
  seasonSuitability: 'Optimal' | 'Moderate' | 'Low';
  waterRequirement: 'Low' | 'Moderate' | 'High';
  waterMmRange: string;
  durationDays: number;
  estimatedCostTotal: number;
  costPerAcre: number;
  yieldRangeQtl: { low: number; high: number };
  revenueRangeINR: { low: number; high: number };
  netProfitRangeINR: { low: number; high: number };
  netProfitMidINR: number;
  riskScore: number; // 0-100
  riskLevel: 'Low' | 'Medium' | 'High';
  confidence: 'High' | 'Medium' | 'Low';
  riskFactors: RiskFactorScore[];
  reasons: string[];
  mspFloor?: number;
}

interface CropAgronomyModel {
  crop: string;
  hindiName: string;
  idealSeasons: SeasonName[];
  idealSoils: PlannerSoilType[];
  waterRequirement: 'Low' | 'Moderate' | 'High';
  waterMmRange: string;
  durationDays: number;
  costPerAcre: number;
  yieldLowPerAcre: number;
  yieldHighPerAcre: number;
  priceLowPerQtl: number;
  priceHighPerQtl: number;
  mspFloor?: number;
  baseWeatherRisk: number;
  baseVolatilityRisk: number;
  baseCropPestRisk: number;
  cropRiskNote: string;
  volatilityNote: string;
}

const CROP_AGRONOMY_MODELS: Record<string, CropAgronomyModel> = {
  Wheat: {
    crop: 'Wheat',
    hindiName: 'गेहूँ',
    idealSeasons: ['Rabi'],
    idealSoils: ['Alluvial Loam', 'Black Cotton (Regur)'],
    waterRequirement: 'Moderate',
    waterMmRange: '350–450 mm (4–5 irrigations)',
    durationDays: 130,
    costPerAcre: 18500,
    yieldLowPerAcre: 18,
    yieldHighPerAcre: 24,
    priceLowPerQtl: 2425,
    priceHighPerQtl: 2860,
    mspFloor: 2425,
    baseWeatherRisk: 24,
    baseVolatilityRisk: 18,
    baseCropPestRisk: 22,
    cropRiskNote: 'Watch for Yellow Rust during foggy Jan mornings; timely CRI irrigation at Day 21 is key.',
    volatilityNote: 'Govt MSP (₹2,425/qtl) cushions downside price risk.',
  },
  Soybean: {
    crop: 'Soybean',
    hindiName: 'सोयाबीन',
    idealSeasons: ['Kharif'],
    idealSoils: ['Black Cotton (Regur)', 'Alluvial Loam'],
    waterRequirement: 'Low',
    waterMmRange: '400–500 mm (mostly Kharif rain)',
    durationDays: 98,
    costPerAcre: 16500,
    yieldLowPerAcre: 7.5,
    yieldHighPerAcre: 11,
    priceLowPerQtl: 4450,
    priceHighPerQtl: 4950,
    mspFloor: 4892,
    baseWeatherRisk: 42,
    baseVolatilityRisk: 34,
    baseCropPestRisk: 35,
    cropRiskNote: 'Sensitive to mid-season dry spells or waterlogging if not sown on Broad-Bed Furrow (BBF).',
    volatilityNote: 'Supported by ₹4,892/qtl MSP, though spot fluctuates with edible-oil crushing demand.',
  },
  Gram: {
    crop: 'Gram',
    hindiName: 'चना',
    idealSeasons: ['Rabi'],
    idealSoils: ['Black Cotton (Regur)', 'Alluvial Loam', 'Sandy Loam'],
    waterRequirement: 'Low',
    waterMmRange: '180–250 mm (1–2 irrigations)',
    durationDays: 110,
    costPerAcre: 15500,
    yieldLowPerAcre: 7,
    yieldHighPerAcre: 10,
    priceLowPerQtl: 5650,
    priceHighPerQtl: 6450,
    mspFloor: 5650,
    baseWeatherRisk: 28,
    baseVolatilityRisk: 24,
    baseCropPestRisk: 30,
    cropRiskNote: 'Pod borer (Helicoverpa) watch at flowering; excels on residual soil moisture.',
    volatilityNote: 'Low downside due to ₹5,650/qtl MSP and steady dal-mill buying.',
  },
  Onion: {
    crop: 'Onion',
    hindiName: 'प्याज',
    idealSeasons: ['Rabi', 'Kharif'],
    idealSoils: ['Black Cotton (Regur)', 'Red Laterite', 'Alluvial Loam'],
    waterRequirement: 'Moderate',
    waterMmRange: '450–550 mm (drip preferred)',
    durationDays: 125,
    costPerAcre: 42000,
    yieldLowPerAcre: 85,
    yieldHighPerAcre: 120,
    priceLowPerQtl: 1650,
    priceHighPerQtl: 2750,
    baseWeatherRisk: 48,
    baseVolatilityRisk: 72,
    baseCropPestRisk: 52,
    cropRiskNote: 'High thrips & Purple Blotch pressure in humid weather; requires shade curing before storage.',
    volatilityNote: 'High market swings driven by export rules and unseasonal rain arrivals.',
  },
  Potato: {
    crop: 'Potato',
    hindiName: 'आलू',
    idealSeasons: ['Rabi'],
    idealSoils: ['Alluvial Loam', 'Sandy Loam'],
    waterRequirement: 'Moderate',
    waterMmRange: '400–500 mm (light frequent)',
    durationDays: 100,
    costPerAcre: 38000,
    yieldLowPerAcre: 80,
    yieldHighPerAcre: 115,
    priceLowPerQtl: 1350,
    priceHighPerQtl: 2050,
    baseWeatherRisk: 40,
    baseVolatilityRisk: 58,
    baseCropPestRisk: 46,
    cropRiskNote: 'Late blight can spread rapidly in cool cloudy weeks; cold-storage cost affects holding returns.',
    volatilityNote: 'Moderate-to-high winter harvest gluts can compress spot rates.',
  },
  Tomato: {
    crop: 'Tomato',
    hindiName: 'टमाटर',
    idealSeasons: ['Zaid', 'Rabi', 'Kharif'],
    idealSoils: ['Red Laterite', 'Alluvial Loam', 'Black Cotton (Regur)'],
    waterRequirement: 'High',
    waterMmRange: '600–750 mm (drip + mulch)',
    durationDays: 115,
    costPerAcre: 54000,
    yieldLowPerAcre: 125,
    yieldHighPerAcre: 185,
    priceLowPerQtl: 1100,
    priceHighPerQtl: 2650,
    baseWeatherRisk: 56,
    baseVolatilityRisk: 86,
    baseCropPestRisk: 64,
    cropRiskNote: 'Highly perishable with fruit-borer, early blight, and leaf-curl virus sensitivity.',
    volatilityNote: 'Extreme price volatility across Indian mandis (₹11/kg to ₹27/kg swings).',
  },
  Garlic: {
    crop: 'Garlic',
    hindiName: 'लहसुन',
    idealSeasons: ['Rabi'],
    idealSoils: ['Black Cotton (Regur)', 'Alluvial Loam'],
    waterRequirement: 'Moderate',
    waterMmRange: '380–480 mm (light drip)',
    durationDays: 140,
    costPerAcre: 46000,
    yieldLowPerAcre: 32,
    yieldHighPerAcre: 48,
    priceLowPerQtl: 9500,
    priceHighPerQtl: 15500,
    baseWeatherRisk: 38,
    baseVolatilityRisk: 64,
    baseCropPestRisk: 44,
    cropRiskNote: 'High seed-clove upfront cost; thrips and purple blotch must be checked early.',
    volatilityNote: 'Strong upside on bold cured grades, but high capital outlay per acre.',
  },
};

export const PLANNER_CROPS_LIST = Object.values(CROP_AGRONOMY_MODELS);

function clampScore(value: number): number {
  return Math.max(5, Math.min(98, Math.round(value)));
}

export function evaluateCropForSeason(
  cropKey: string,
  inputs: SeasonPlannerInputs,
): CropSeasonEvaluation {
  const model = CROP_AGRONOMY_MODELS[cropKey] ?? CROP_AGRONOMY_MODELS.Wheat;
  const acres = Math.max(0.5, inputs.landSizeAcres);

  // 1. Season Suitability
  const inIdealSeason = model.idealSeasons.includes(inputs.season);
  const seasonSuitability: CropSeasonEvaluation['seasonSuitability'] = inIdealSeason
    ? 'Optimal'
    : inputs.season === 'Zaid' && model.crop === 'Onion'
      ? 'Moderate'
      : 'Low';

  const soilMatch = model.idealSoils.includes(inputs.soilType);

  // 2. Water availability risk vs crop water requirement
  let waterRisk = 25;
  let waterReason = `${model.crop} needs ${model.waterRequirement.toLowerCase()} water (${model.waterMmRange}), well matched to ${inputs.irrigation}.`;

  if (inputs.irrigation === 'Limited / Rainfed Only') {
    if (model.waterRequirement === 'High') {
      waterRisk = 88;
      waterReason = `High water risk: ${model.crop} requires ${model.waterMmRange}, unsuitable without reliable irrigation.`;
    } else if (model.waterRequirement === 'Moderate') {
      waterRisk = 66;
      waterReason = `Moderate-high water risk: ${model.crop} needs supplementary irrigation if rains fail.`;
    } else {
      waterRisk = 32;
      waterReason = `Low-water crop (${model.waterMmRange}) fits rainfed/residual moisture well.`;
    }
  } else if (inputs.irrigation === 'Rainfed + Farm Pond') {
    waterRisk =
      model.waterRequirement === 'High' ? 68 : model.waterRequirement === 'Moderate' ? 42 : 20;
    if (model.waterRequirement === 'High') {
      waterReason = `Farm pond alone may face stress during peak flowering/fruiting of ${model.crop}.`;
    }
  } else {
    waterRisk = model.waterRequirement === 'High' ? 28 : 16;
  }

  // 3. Weather exposure risk
  let weatherRisk = model.baseWeatherRisk;
  if (!inIdealSeason) weatherRisk += 28;
  if (inputs.season === 'Zaid' && (model.crop === 'Wheat' || model.crop === 'Potato')) {
    weatherRisk += 20;
  }
  weatherRisk = clampScore(weatherRisk);
  const weatherReason = inIdealSeason
    ? `${inputs.season} climate in ${inputs.district} aligns with ${model.crop}'s ${model.durationDays}-day cycle.`
    : `Off-season penalty: ${inputs.season} exposes ${model.crop} to temperature/rain stress.`;

  // 4. Cultivation expense exposure
  const estimatedCostTotal = Math.round(model.costPerAcre * acres);
  const expenseRisk = clampScore(
    model.costPerAcre >= 45000 ? 68 : model.costPerAcre >= 35000 ? 52 : 24,
  );
  const expenseReason = `Estimated working capital is ₹${model.costPerAcre.toLocaleString('en-IN')}/acre (Total ${estimatedCostTotal.toLocaleString('en-IN')}).`;

  // 5. Market price volatility
  const volatilityRisk = clampScore(model.baseVolatilityRisk);

  // 6. Crop & Soil risk
  const cropRisk = clampScore(model.baseCropPestRisk + (soilMatch ? 0 : 18));
  const cropReason = soilMatch
    ? `${inputs.soilType} suits ${model.crop}. ${model.cropRiskNote}`
    : `${inputs.soilType} is sub-optimal for ${model.crop}. ${model.cropRiskNote}`;

  // Yield & Profit adjustments for season/soil/irrigation suitability
  const yieldMultiplier =
    (inIdealSeason ? 1 : 0.72) *
    (soilMatch ? 1 : 0.88) *
    (waterRisk >= 70 ? 0.76 : waterRisk >= 50 ? 0.9 : 1);

  const yieldLow = Number((model.yieldLowPerAcre * acres * yieldMultiplier).toFixed(1));
  const yieldHigh = Number((model.yieldHighPerAcre * acres * yieldMultiplier).toFixed(1));

  const revLow = Math.round(yieldLow * model.priceLowPerQtl);
  const revHigh = Math.round(yieldHigh * model.priceHighPerQtl);
  const profitLow = revLow - estimatedCostTotal;
  const profitHigh = revHigh - estimatedCostTotal;
  const profitMid = Math.round((profitLow + profitHigh) / 2);

  // Weighted overall demo Risk Score (0-100)
  const overallRisk = clampScore(
    weatherRisk * 0.22 +
      waterRisk * 0.24 +
      expenseRisk * 0.16 +
      volatilityRisk * 0.22 +
      cropRisk * 0.16,
  );

  const riskLevel: CropSeasonEvaluation['riskLevel'] =
    overallRisk <= 35 ? 'Low' : overallRisk <= 62 ? 'Medium' : 'High';

  const confidence: CropSeasonEvaluation['confidence'] =
    inIdealSeason && soilMatch && waterRisk < 55
      ? 'High'
      : !inIdealSeason || waterRisk >= 75
        ? 'Low'
        : 'Medium';

  const riskFactors: RiskFactorScore[] = [
    {
      key: 'weather',
      labelEn: 'Weather Exposure',
      labelHi: 'मौसम जोखिम',
      score: weatherRisk,
      reason: weatherReason,
    },
    {
      key: 'water',
      labelEn: 'Water Availability',
      labelHi: 'सिंचाई जोखिम',
      score: waterRisk,
      reason: waterReason,
    },
    {
      key: 'expense',
      labelEn: 'Cultivation Expense',
      labelHi: 'लागत दबाव',
      score: expenseRisk,
      reason: expenseReason,
    },
    {
      key: 'volatility',
      labelEn: 'Price Volatility',
      labelHi: 'भाव उतार-चढ़ाव',
      score: volatilityRisk,
      reason: model.volatilityNote,
    },
    {
      key: 'cropRisk',
      labelEn: 'Crop & Pest Risk',
      labelHi: 'फसल व रोग जोखिम',
      score: cropRisk,
      reason: cropReason,
    },
  ];

  const reasons = [weatherReason, waterReason, model.volatilityNote, cropReason];

  return {
    crop: model.crop,
    hindiName: model.hindiName,
    idealSeasons: model.idealSeasons,
    seasonSuitability,
    waterRequirement: model.waterRequirement,
    waterMmRange: model.waterMmRange,
    durationDays: model.durationDays,
    estimatedCostTotal,
    costPerAcre: model.costPerAcre,
    yieldRangeQtl: { low: yieldLow, high: yieldHigh },
    revenueRangeINR: { low: revLow, high: revHigh },
    netProfitRangeINR: { low: profitLow, high: profitHigh },
    netProfitMidINR: profitMid,
    riskScore: overallRisk,
    riskLevel,
    confidence,
    riskFactors,
    reasons,
    mspFloor: model.mspFloor,
  };
}
