export type LanguageCode = 'EN' | 'HI' | 'MR';

export type SeasonName = 'Kharif' | 'Rabi' | 'Zaid';

export type FarmingType =
  | 'Irrigated (सिंचित)'
  | 'Rainfed (वर्षा आधारित)'
  | 'Mixed (मिश्रित)'
  | 'Organic (जैविक)'
  | 'Protected / Polyhouse';

export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  passwordHint?: string;
  village: string;
  district: string;
  state: string;
  totalAcres: number;
  farmingType: FarmingType;
  soilType: 'Black Cotton (Regur)' | 'Alluvial Loam' | 'Red Laterite' | 'Sandy Loam';
  irrigationSource: 'Drip + Borewell' | 'Canal + Tube Well' | 'Rainfed + Farm Pond';
  primaryCrops: string[];
  language: LanguageCode;
  privacyAccepted?: boolean;
  dpdpConsentAccepted?: boolean;
  onboardingCompleted?: boolean;
  isGuestDemo?: boolean;
  createdAt: string;
}

export interface FarmPlot {
  id: string;
  name: string;
  crop: string;
  variety: string;
  season: SeasonName;
  acres: number;
  sowingDate: string;
  expectedHarvestDate: string;
  stage: string;
  healthStatus: 'Healthy' | 'Watch' | 'Action Needed';
}

export interface MandiPriceRecord {
  id: string;
  commodity: string;
  hindiCommodity: string;
  variety: string;
  mandiName: string;
  district: string;
  state: string;
  date: string;
  modalPricePerQuintal: number;
  minPricePerQuintal: number;
  maxPricePerQuintal: number;
  mspPerQuintal?: number;
  arrivalsTonnes: number;
  change7dPercent: number;
  distanceKm: number;
  transportPerQuintal: number;
  signal: 'SELL_NOW' | 'HOLD_7_DAYS' | 'SPLIT_SELL';
  signalReason: string;
  updatedAt: string;
  dataSourceType: 'sample_demo';
  dataSourceLabel: string;
  trend7d: { day: string; price: number; arrivals: number }[];
  trend6m: { month: string; modal: number; min: number; max: number; msp?: number }[];
}

export type ExpenseCategory =
  | 'Land preparation'
  | 'Seeds'
  | 'Sowing'
  | 'Fertilizers'
  | 'Pesticides'
  | 'Irrigation'
  | 'Labour'
  | 'Harvesting'
  | 'Transportation'
  | 'Other';

export interface DiaryEntry {
  id: string;
  date: string;
  plotId: string;
  plotName: string;
  crop: string;
  season?: SeasonName;
  category: ExpenseCategory | 'Fertilizer' | 'Spray' | 'Labor' | 'Harvest' | 'Sale';
  title: string;
  notes: string;
  amountINR: number;
  flow: 'expense' | 'income' | 'neutral';
  quantityLabel?: string;
}

export interface PlannerTask {
  id: string;
  crop: string;
  season: SeasonName;
  stage: string;
  dayWindow: string;
  title: string;
  details: string;
  dosageOrAction: string;
  priority: 'High' | 'Medium' | 'Routine';
  completed: boolean;
}

export interface CropTemplate {
  id: string;
  name: string;
  hindiName: string;
  season: SeasonName;
  durationDays: number;
  typicalYieldQuintalsPerAcre: number;
  seedCostPerAcre: number;
  fertilizerCostPerAcre: number;
  pesticideCostPerAcre: number;
  laborCostPerAcre: number;
  irrigationCostPerAcre: number;
  harvestTransportPerAcre: number;
  benchmarkMandiPrice: number;
  mspPrice?: number;
  idealSoil: string;
  waterRequirement: 'Low' | 'Moderate' | 'High';
  stages: {
    stage: string;
    dayWindow: string;
    focus: string;
    recommendedAction: string;
  }[];
}

export interface DiseaseCase {
  id: string;
  crop: string;
  diseaseName: string;
  localName: string;
  pathogenType: 'Fungal' | 'Bacterial' | 'Viral' | 'Pest' | 'Uncertain / Stress';
  severity: 'High' | 'Moderate' | 'Low';
  confidenceLevel: 'High' | 'Medium' | 'Low';
  confidencePercent: number;
  symptoms: string[];
  possibleCauses: string[];
  immediateAction: string;
  organicTreatment: string;
  chemicalTreatment: string;
  preventionGuidance: string[];
  preHarvestIntervalDays: number;
  estimatedYieldLossIfIgnored: string;
  visualPattern: 'spots' | 'rust' | 'curl' | 'rot' | 'bollworm';
}

export interface DiseaseScanHistory {
  id: string;
  scannedAt: string;
  crop: string;
  diseaseName: string;
  severity: 'High' | 'Moderate' | 'Low';
  confidencePercent: number;
  imageLabel: string;
  loggedToDiary: boolean;
}

export interface HourlySpraySlot {
  hourLabel: string;
  tempC: number;
  humidityPercent: number;
  windKmh: number;
  rainProbPercent: number;
  suitability: 'Optimal' | 'Caution' | 'Avoid';
  reason: string;
}

export interface DailyForecast {
  day: string;
  dateLabel: string;
  condition: 'Sunny' | 'Partly Cloudy' | 'Light Showers' | 'Breezy' | 'Humid';
  minTempC: number;
  maxTempC: number;
  rainProbPercent: number;
  rainfallMm: number;
  windKmh: number;
  humidityPercent: number;
  sprayRating: 'Good' | 'Moderate' | 'No Spray';
}

export interface CropWeatherAdvisoryItem {
  crop: string;
  hindiName: string;
  riskLevel: 'Low' | 'Moderate' | 'High';
  advisory: string;
}

export interface DistrictWeather {
  district: string;
  state: string;
  currentTempC: number;
  feelsLikeC: number;
  humidityPercent: number;
  windKmh: number;
  rainProbTodayPercent: number;
  uvIndex: number;
  soilMoistureLabel: string;
  updatedAtLabel: string;
  alertBanner?: {
    level: 'warning' | 'advisory';
    title: string;
    message: string;
  };
  hourlySpraySlots: HourlySpraySlot[];
  forecast7d: DailyForecast[];
  cropAdvisories: CropWeatherAdvisoryItem[];
  dailyRecommendations: string[];
}

export interface WarehouseDirectoryItem {
  id: string;
  name: string;
  hindiName: string;
  district: string;
  state: string;
  address: string;
  distanceKm: number;
  facilityType: 'WDRA Godown' | 'Cold Storage' | 'Rural Agro Godown' | 'Kanda Chawl Shed';
  totalCapacityMT: number;
  availableCapacityMT: number;
  pricePerTonPerMonthINR: number;
  monthlyChargePerQuintalINR: number;
  yearlyChargePerTonINR: number;
  supportedCrops: string[];
  features: string[];
  contactPerson: string;
  contactPhone: string;
  enwrAvailable: boolean;
  dataSourceLabel: string;
}

export interface WarehouseEnquiry {
  id: string;
  warehouseId: string;
  warehouseName: string;
  district: string;
  farmerName: string;
  phone: string;
  crop: string;
  quantityTons: number;
  durationMonths: number;
  notes: string;
  submittedAt: string;
  status: 'Enquiry Saved (Demo)';
}
export interface WarehouseLot {
  id: string;
  commodity: string;
  variety: string;
  quantityQuintals: number;
  storageName: string;
  storageType: 'On-Farm Godown' | 'Cold Storage' | 'WDRA Warehouse';
  storedSince: string;
  moisturePercent: number;
  targetMoisturePercent: number;
  tempCelsius: number;
  spoilageRisk: 'Low' | 'Moderate' | 'High';
  safeHoldDaysLeft: number;
  estimatedValueINR: number;
  enwrPledged: boolean;
}

export interface InputInventoryItem {
  id: string;
  name: string;
  category: 'Seed' | 'Fertilizer' | 'Bio-Input' | 'Crop Protection';
  quantityRemaining: number;
  unit: string;
  reorderThreshold: number;
  lastPurchasedDate: string;
}

export interface ProfitScenario {
  id: string;
  savedAt: string;
  crop: string;
  acres: number;
  totalCostINR: number;
  expectedRevenueINR: number;
  netProfitINR: number;
  breakEvenPricePerQuintal: number;
  roiPercent: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  intent?: string;
  actionTag?: {
    label: string;
    route: string;
  };
  secondaryActionTag?: {
    label: string;
    route: string;
  };
}
