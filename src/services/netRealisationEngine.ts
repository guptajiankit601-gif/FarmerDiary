export type DecisionRecommendationType = 'SELL_NOW' | 'STORE' | 'SELL_AT_ANOTHER_MANDI';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface NetRealisationInputs {
  crop: string;
  quantityQuintals: number;
  mandiPricePerQuintal: number;
  commissionPct: number;
  mandiFeePct: number;
  shrinkagePct: number;
  transportCostPerQuintal: number;
  loadingCostPerQuintal: number;
  unloadingCostPerQuintal: number;
  otherExpensesPerQuintal: number;
  seasonCultivationExpenses: number;
}

export interface NetRealisationBreakdown {
  grossValueTotal: number;
  commissionPerQuintal: number;
  mandiFeePerQuintal: number;
  shrinkagePerQuintal: number;
  totalPctDeductionRatio: number;
  priceAfterPctDeductions: number;
  loadingUnloadingPerQuintal: number;
  logisticsTotalPerQuintal: number;
  netPerQuintal: number;
  totalNetRealisation: number;
  totalProfit: number;
  roiPercent: number;
  breakEvenMandiPricePerQuintal: number;
}

export interface StoreOptionInputs {
  monthsToStore: number;
  storageCostPerQuintalPerMonth: number;
  interestRatePctPerMonth: number;
  extraStorageShrinkagePct: number;
  expectedPriceLowPerQuintal: number;
  expectedPriceHighPerQuintal: number;
}

export interface AlternateMandiInputs {
  mandiName: string;
  district: string;
  alternatePricePerQuintal: number;
  additionalTransportPerQuintal: number;
}

export interface OptionEvaluation {
  type: DecisionRecommendationType;
  titleEn: string;
  titleHi: string;
  subtitle: string;
  netPerQuintalMid: number;
  netPerQuintalLow: number;
  netPerQuintalHigh: number;
  totalNetRealisationMid: number;
  estimatedProfitMid: number;
  estimatedProfitLow: number;
  estimatedProfitHigh: number;
  carryAndExtraCostsPerQuintal: number;
  storageCostTotal: number;
  interestCostTotal: number;
  additionalTransportTotal: number;
  confidence: ConfidenceLevel;
}

export interface DecisionEngineOutput {
  recommended: DecisionRecommendationType;
  recommendedLabelEn: string;
  recommendedLabelHi: string;
  estimatedProfitMid: number;
  expectedProfitRange: { low: number; high: number };
  expectedPerQuintalRange: { low: number; high: number };
  confidence: ConfidenceLevel;
  explanationEn: string;
  explanationHi: string;
  factors: string[];
  sellNow: OptionEvaluation;
  store: OptionEvaluation;
  anotherMandi: OptionEvaluation;
}

export interface CropDefaultProfile {
  crop: string;
  hindi: string;
  quantityQuintals: number;
  mandiPricePerQuintal: number;
  commissionPct: number;
  mandiFeePct: number;
  shrinkagePct: number;
  transportCostPerQuintal: number;
  loadingCostPerQuintal: number;
  unloadingCostPerQuintal: number;
  otherExpensesPerQuintal: number;
  seasonCultivationExpenses: number;
  storageCostPerQtlMonth: number;
  extraStorageShrinkagePct: number;
  futureLowMultiplier: number;
  futureHighMultiplier: number;
  isPerishable: boolean;
  altMandiName: string;
  altMandiDistrict: string;
  altMandiPricePerQuintal: number;
  additionalTransportPerQuintal: number;
}

export const CROP_NET_REALISATION_DEFAULTS: Record<string, CropDefaultProfile> = {
  Wheat: {
    crop: 'Wheat',
    hindi: 'गेहूँ',
    quantityQuintals: 50,
    mandiPricePerQuintal: 2690,
    commissionPct: 2.0,
    mandiFeePct: 1.5,
    shrinkagePct: 1.5,
    transportCostPerQuintal: 55,
    loadingCostPerQuintal: 18,
    unloadingCostPerQuintal: 15,
    otherExpensesPerQuintal: 12,
    seasonCultivationExpenses: 44000,
    storageCostPerQtlMonth: 35,
    extraStorageShrinkagePct: 0.8,
    futureLowMultiplier: 1.01,
    futureHighMultiplier: 1.07,
    isPerishable: false,
    altMandiName: 'Sehore Krishi Upaj Mandi',
    altMandiDistrict: 'Sehore',
    altMandiPricePerQuintal: 2860,
    additionalTransportPerQuintal: 30,
  },
  Soybean: {
    crop: 'Soybean',
    hindi: 'सोयाबीन',
    quantityQuintals: 30,
    mandiPricePerQuintal: 4680,
    commissionPct: 2.0,
    mandiFeePct: 1.5,
    shrinkagePct: 2.0,
    transportCostPerQuintal: 70,
    loadingCostPerQuintal: 20,
    unloadingCostPerQuintal: 15,
    otherExpensesPerQuintal: 15,
    seasonCultivationExpenses: 56000,
    storageCostPerQtlMonth: 45,
    extraStorageShrinkagePct: 1.0,
    futureLowMultiplier: 1.04,
    futureHighMultiplier: 1.12,
    isPerishable: false,
    altMandiName: 'Ujjain Chimanganj Mandi',
    altMandiDistrict: 'Ujjain',
    altMandiPricePerQuintal: 4745,
    additionalTransportPerQuintal: 35,
  },
  Gram: {
    crop: 'Gram',
    hindi: 'चना',
    quantityQuintals: 25,
    mandiPricePerQuintal: 6180,
    commissionPct: 2.0,
    mandiFeePct: 1.5,
    shrinkagePct: 1.5,
    transportCostPerQuintal: 60,
    loadingCostPerQuintal: 20,
    unloadingCostPerQuintal: 15,
    otherExpensesPerQuintal: 15,
    seasonCultivationExpenses: 48000,
    storageCostPerQtlMonth: 45,
    extraStorageShrinkagePct: 0.8,
    futureLowMultiplier: 1.01,
    futureHighMultiplier: 1.06,
    isPerishable: false,
    altMandiName: 'Sehore Krishi Upaj Mandi',
    altMandiDistrict: 'Sehore',
    altMandiPricePerQuintal: 6320,
    additionalTransportPerQuintal: 25,
  },
  Onion: {
    crop: 'Onion',
    hindi: 'प्याज',
    quantityQuintals: 85,
    mandiPricePerQuintal: 2480,
    commissionPct: 2.5,
    mandiFeePct: 1.0,
    shrinkagePct: 3.5,
    transportCostPerQuintal: 95,
    loadingCostPerQuintal: 25,
    unloadingCostPerQuintal: 20,
    otherExpensesPerQuintal: 20,
    seasonCultivationExpenses: 96000,
    storageCostPerQtlMonth: 65,
    extraStorageShrinkagePct: 3.5,
    futureLowMultiplier: 1.04,
    futureHighMultiplier: 1.18,
    isPerishable: false,
    altMandiName: 'Pimpalgaon Baswant APMC',
    altMandiDistrict: 'Nashik',
    altMandiPricePerQuintal: 2630,
    additionalTransportPerQuintal: 30,
  },
  Potato: {
    crop: 'Potato',
    hindi: 'आलू',
    quantityQuintals: 100,
    mandiPricePerQuintal: 1780,
    commissionPct: 2.5,
    mandiFeePct: 1.0,
    shrinkagePct: 2.5,
    transportCostPerQuintal: 65,
    loadingCostPerQuintal: 22,
    unloadingCostPerQuintal: 18,
    otherExpensesPerQuintal: 15,
    seasonCultivationExpenses: 85000,
    storageCostPerQtlMonth: 95,
    extraStorageShrinkagePct: 2.0,
    futureLowMultiplier: 0.96,
    futureHighMultiplier: 1.05,
    isPerishable: false,
    altMandiName: 'Bhopal Karond Mandi',
    altMandiDistrict: 'Bhopal',
    altMandiPricePerQuintal: 1890,
    additionalTransportPerQuintal: 55,
  },
  Tomato: {
    crop: 'Tomato',
    hindi: 'टमाटर',
    quantityQuintals: 60,
    mandiPricePerQuintal: 2150,
    commissionPct: 4.0,
    mandiFeePct: 1.0,
    shrinkagePct: 4.5,
    transportCostPerQuintal: 70,
    loadingCostPerQuintal: 28,
    unloadingCostPerQuintal: 22,
    otherExpensesPerQuintal: 30,
    seasonCultivationExpenses: 68000,
    storageCostPerQtlMonth: 180,
    extraStorageShrinkagePct: 14.0,
    futureLowMultiplier: 0.85,
    futureHighMultiplier: 1.06,
    isPerishable: true,
    altMandiName: 'Indore Devi Ahilyabai Mandi',
    altMandiDistrict: 'Indore',
    altMandiPricePerQuintal: 2210,
    additionalTransportPerQuintal: 75,
  },
  Garlic: {
    crop: 'Garlic',
    hindi: 'लहसुन',
    quantityQuintals: 20,
    mandiPricePerQuintal: 13850,
    commissionPct: 2.5,
    mandiFeePct: 1.5,
    shrinkagePct: 2.5,
    transportCostPerQuintal: 90,
    loadingCostPerQuintal: 30,
    unloadingCostPerQuintal: 25,
    otherExpensesPerQuintal: 35,
    seasonCultivationExpenses: 92000,
    storageCostPerQtlMonth: 120,
    extraStorageShrinkagePct: 2.0,
    futureLowMultiplier: 1.03,
    futureHighMultiplier: 1.11,
    isPerishable: false,
    altMandiName: 'Ujjain Chimanganj Mandi',
    altMandiDistrict: 'Ujjain',
    altMandiPricePerQuintal: 14200,
    additionalTransportPerQuintal: 55,
  },
};

/**
 * Exact Net Realisation calculation:
 * Net per quintal = Price × (1 - commission% - mandi fee% - shrinkage%) - transport - loading/unloading - other expenses
 * Total profit = Net per quintal × quantity - season cost
 */
export function calculateNetRealisation(inputs: NetRealisationInputs): NetRealisationBreakdown {
  const qty = Math.max(0.1, inputs.quantityQuintals);
  const price = Math.max(0, inputs.mandiPricePerQuintal);
  const commPct = Math.max(0, Math.min(25, inputs.commissionPct));
  const feePct = Math.max(0, Math.min(20, inputs.mandiFeePct));
  const shrinkPct = Math.max(0, Math.min(35, inputs.shrinkagePct));

  const deductionRatio = Math.min(0.85, (commPct + feePct + shrinkPct) / 100);
  const commissionPerQuintal = price * (commPct / 100);
  const mandiFeePerQuintal = price * (feePct / 100);
  const shrinkagePerQuintal = price * (shrinkPct / 100);

  const priceAfterPctDeductions = price * (1 - deductionRatio);
  const loadingUnloadingPerQuintal =
    Math.max(0, inputs.loadingCostPerQuintal) + Math.max(0, inputs.unloadingCostPerQuintal);
  const logisticsTotalPerQuintal =
    Math.max(0, inputs.transportCostPerQuintal) +
    loadingUnloadingPerQuintal +
    Math.max(0, inputs.otherExpensesPerQuintal);

  const netPerQuintal = priceAfterPctDeductions - logisticsTotalPerQuintal;
  const totalNetRealisation = netPerQuintal * qty;
  const seasonCost = Math.max(0, inputs.seasonCultivationExpenses);
  const totalProfit = totalNetRealisation - seasonCost;

  const totalExplicitOutlay = seasonCost + logisticsTotalPerQuintal * qty;
  const roiPercent = totalExplicitOutlay > 0 ? (totalProfit / totalExplicitOutlay) * 100 : 0;

  // Minimum mandi price required so that (Price * (1 - deductionRatio) - logistics) * qty == seasonCost
  const perQtlSeasonTarget = seasonCost / qty;
  const retentionFactor = Math.max(0.15, 1 - deductionRatio);
  const breakEvenMandiPricePerQuintal =
    (perQtlSeasonTarget + logisticsTotalPerQuintal) / retentionFactor;

  return {
    grossValueTotal: price * qty,
    commissionPerQuintal,
    mandiFeePerQuintal,
    shrinkagePerQuintal,
    totalPctDeductionRatio: deductionRatio,
    priceAfterPctDeductions,
    loadingUnloadingPerQuintal,
    logisticsTotalPerQuintal,
    netPerQuintal,
    totalNetRealisation,
    totalProfit,
    roiPercent,
    breakEvenMandiPricePerQuintal,
  };
}

/**
 * Compares 3 options deterministically:
 * 1) SELL NOW at current mandi
 * 2) STORE produce for N months
 * 3) SELL AT ANOTHER MANDI with alternate rate & additional freight
 */
export function evaluateSellVsStoreVsAlternate(
  inputs: NetRealisationInputs,
  storeInputs: StoreOptionInputs,
  altInputs: AlternateMandiInputs,
  isPerishable = false,
): DecisionEngineOutput {
  const base = calculateNetRealisation(inputs);
  const qty = Math.max(0.1, inputs.quantityQuintals);
  const seasonCost = Math.max(0, inputs.seasonCultivationExpenses);
  const retentionFactor = Math.max(0.15, 1 - base.totalPctDeductionRatio);

  // 1. SELL NOW
  const sellNowLowNet = inputs.mandiPricePerQuintal * 0.97 * retentionFactor - base.logisticsTotalPerQuintal;
  const sellNowHighNet = inputs.mandiPricePerQuintal * 1.03 * retentionFactor - base.logisticsTotalPerQuintal;
  const sellNow: OptionEvaluation = {
    type: 'SELL_NOW',
    titleEn: 'Sell at Current Mandi',
    titleHi: 'वर्तमान मंडी में अभी बेचें',
    subtitle: 'Immediate auction & zero storage carry risk',
    netPerQuintalMid: base.netPerQuintal,
    netPerQuintalLow: sellNowLowNet,
    netPerQuintalHigh: sellNowHighNet,
    totalNetRealisationMid: base.totalNetRealisation,
    estimatedProfitMid: base.totalProfit,
    estimatedProfitLow: sellNowLowNet * qty - seasonCost,
    estimatedProfitHigh: sellNowHighNet * qty - seasonCost,
    carryAndExtraCostsPerQuintal: 0,
    storageCostTotal: 0,
    interestCostTotal: 0,
    additionalTransportTotal: 0,
    confidence: 'High',
  };

  // 2. STORE
  const months = Math.max(0.5, storeInputs.monthsToStore);
  const storagePerQtl = Math.max(0, storeInputs.storageCostPerQuintalPerMonth) * months;
  const interestPerQtl =
    inputs.mandiPricePerQuintal * (Math.max(0, storeInputs.interestRatePctPerMonth) / 100) * months;
  const futureShrinkPct = Math.min(30, Math.max(0, storeInputs.extraStorageShrinkagePct));
  const storeRetentionFactor = Math.max(
    0.1,
    1 - base.totalPctDeductionRatio - futureShrinkPct / 100,
  );
  const futureLow = Math.max(0, storeInputs.expectedPriceLowPerQuintal);
  const futureHigh = Math.max(futureLow, storeInputs.expectedPriceHighPerQuintal);
  const futureMid = (futureLow + futureHigh) / 2;

  const storeCarryPerQtl = storagePerQtl + interestPerQtl;
  const storeNetLow = futureLow * storeRetentionFactor - base.logisticsTotalPerQuintal - storeCarryPerQtl;
  const storeNetHigh = futureHigh * storeRetentionFactor - base.logisticsTotalPerQuintal - storeCarryPerQtl;
  const storeNetMid = futureMid * storeRetentionFactor - base.logisticsTotalPerQuintal - storeCarryPerQtl;

  const store: OptionEvaluation = {
    type: 'STORE',
    titleEn: `Store for ${months} mo`,
    titleHi: `${months} माह भंडारण (Store)`,
    subtitle: isPerishable
      ? 'High spoilage penalty for perishable produce'
      : 'After godown rent, interest & moisture loss',
    netPerQuintalMid: storeNetMid,
    netPerQuintalLow: storeNetLow,
    netPerQuintalHigh: storeNetHigh,
    totalNetRealisationMid: storeNetMid * qty,
    estimatedProfitMid: storeNetMid * qty - seasonCost,
    estimatedProfitLow: storeNetLow * qty - seasonCost,
    estimatedProfitHigh: storeNetHigh * qty - seasonCost,
    carryAndExtraCostsPerQuintal: storeCarryPerQtl,
    storageCostTotal: storagePerQtl * qty,
    interestCostTotal: interestPerQtl * qty,
    additionalTransportTotal: 0,
    confidence: isPerishable ? 'Low' : futureHigh - futureLow > inputs.mandiPricePerQuintal * 0.14 ? 'Medium' : 'Medium',
  };

  // 3. SELL AT ANOTHER MANDI
  const altPrice = Math.max(0, altInputs.alternatePricePerQuintal);
  const extraFreight = Math.max(0, altInputs.additionalTransportPerQuintal);
  const altNetMid = altPrice * retentionFactor - base.logisticsTotalPerQuintal - extraFreight;
  const altNetLow = altPrice * 0.965 * retentionFactor - base.logisticsTotalPerQuintal - extraFreight;
  const altNetHigh = altPrice * 1.035 * retentionFactor - base.logisticsTotalPerQuintal - extraFreight;

  const anotherMandi: OptionEvaluation = {
    type: 'SELL_AT_ANOTHER_MANDI',
    titleEn: `Sell at ${altInputs.district} Mandi`,
    titleHi: `${altInputs.district} मंडी में बेचें`,
    subtitle: altInputs.mandiName,
    netPerQuintalMid: altNetMid,
    netPerQuintalLow: altNetLow,
    netPerQuintalHigh: altNetHigh,
    totalNetRealisationMid: altNetMid * qty,
    estimatedProfitMid: altNetMid * qty - seasonCost,
    estimatedProfitLow: altNetLow * qty - seasonCost,
    estimatedProfitHigh: altNetHigh * qty - seasonCost,
    carryAndExtraCostsPerQuintal: extraFreight,
    storageCostTotal: 0,
    interestCostTotal: 0,
    additionalTransportTotal: extraFreight * qty,
    confidence: altNetMid - sellNow.netPerQuintalMid >= 60 ? 'High' : 'Medium',
  };

  // Deterministic Decision Rules (preferring Sell Now unless Store or Alternate clearly beats friction threshold)
  const storeGainPerQtl = store.netPerQuintalMid - sellNow.netPerQuintalMid;
  const altGainPerQtl = anotherMandi.netPerQuintalMid - sellNow.netPerQuintalMid;

  let winner: OptionEvaluation = sellNow;
  let recommended: DecisionRecommendationType = 'SELL_NOW';
  let labelEn = 'SELL NOW';
  let labelHi = 'अभी बेचें (SELL NOW)';
  let confidence: ConfidenceLevel = 'High';
  let explanationEn = '';
  let explanationHi = '';

  if (!isPerishable && storeGainPerQtl >= 45 && store.netPerQuintalMid >= anotherMandi.netPerQuintalMid) {
    winner = store;
    recommended = 'STORE';
    labelEn = 'STORE';
    labelHi = 'स्टोर रखें (STORE)';
    confidence = store.netPerQuintalLow >= sellNow.netPerQuintalMid ? 'High' : 'Medium';
    explanationEn = `Expected post-storage net realisation (${Math.round(store.netPerQuintalMid)}/qtl) beats immediate sale by ₹${Math.round(storeGainPerQtl)}/qtl even after deducting storage, interest, and extra shrinkage.`;
    explanationHi = `भंडारण खर्च, ब्याज और सूखने के बाद भी अनुमानित शुद्ध भाव (₹${Math.round(store.netPerQuintalMid)}/क्विंटल) आज बेचने से ₹${Math.round(storeGainPerQtl)}/क्विंटल अधिक बैठता है।`;
  } else if (altGainPerQtl >= 25) {
    winner = anotherMandi;
    recommended = 'SELL_AT_ANOTHER_MANDI';
    labelEn = 'SELL AT ANOTHER MANDI';
    labelHi = 'दूसरी मंडी में बेचें';
    confidence = anotherMandi.confidence;
    explanationEn = `${altInputs.mandiName} yields ₹${Math.round(altGainPerQtl)}/qtl higher net profit after deducting ₹${Math.round(extraFreight)}/qtl extra transport and all mandi commissions.`;
    explanationHi = `₹${Math.round(extraFreight)}/क्विंटल अतिरिक्त भाड़ा और मंडी शुल्क घटाने के बाद भी ${altInputs.mandiName} में ₹${Math.round(altGainPerQtl)}/क्विंटल अधिक शुद्ध मुनाफ़ा मिल रहा है।`;
  } else {
    winner = sellNow;
    recommended = 'SELL_NOW';
    labelEn = 'SELL NOW';
    labelHi = 'अभी बेचें (SELL NOW)';
    confidence = 'High';
    explanationEn = isPerishable
      ? `${inputs.crop} carries high spoilage risk during storage, and nearby mandis do not justify extra freight. Selling locally locks in ₹${Math.round(sellNow.netPerQuintalMid)}/qtl safely.`
      : `Current mandi net realisation (₹${Math.round(sellNow.netPerQuintalMid)}/qtl) avoids storage interest/shrinkage drag and extra freight uncertainty.`;
    explanationHi = isPerishable
      ? `${inputs.crop} जल्दी खराब होने वाली फसल है और दूसरी मंडी का अतिरिक्त भाड़ा लाभ कम कर देता है। अभी स्थानीय मंडी में ₹${Math.round(sellNow.netPerQuintalMid)}/क्विंटल पर बेचना सबसे सुरक्षित है।`
      : `वर्तमान मंडी में अभी बेचने पर ₹${Math.round(sellNow.netPerQuintalMid)}/क्विंटल शुद्ध प्राप्ति मिल रही है, जिससे भंडारण ब्याज और अतिरिक्त भाड़े का जोखिम बचता है।`;
  }

  const pctDragPerQtl =
    base.commissionPerQuintal + base.mandiFeePerQuintal + base.shrinkagePerQuintal;

  const factors = [
    `Mandi deductions (${inputs.commissionPct}% comm + ${inputs.mandiFeePct}% fee + ${inputs.shrinkagePct}% shrinkage) reduce price by ₹${Math.round(pctDragPerQtl)}/qtl`,
    `Logistics & handling (transport + loading/unloading + other) deduct ₹${Math.round(base.logisticsTotalPerQuintal)}/qtl`,
    `Break-even mandi price to cover ₹${Math.round(seasonCost).toLocaleString('en-IN')} season cost is ₹${Math.round(base.breakEvenMandiPricePerQuintal)}/qtl`,
    isPerishable
      ? `Perishability penalty: ${futureShrinkPct}% estimated spoilage weight loss if stored`
      : `30-day storage carry cost (rent + interest): ₹${Math.round(storeCarryPerQtl)}/qtl`,
    `Alternate mandi (${altInputs.district}) freight spread: +₹${Math.round(extraFreight)}/qtl transport vs +₹${Math.round(altPrice - inputs.mandiPricePerQuintal)}/qtl gross price`,
  ];

  return {
    recommended,
    recommendedLabelEn: labelEn,
    recommendedLabelHi: labelHi,
    estimatedProfitMid: winner.estimatedProfitMid,
    expectedProfitRange: {
      low: winner.estimatedProfitLow,
      high: winner.estimatedProfitHigh,
    },
    expectedPerQuintalRange: {
      low: winner.netPerQuintalLow,
      high: winner.netPerQuintalHigh,
    },
    confidence,
    explanationEn,
    explanationHi,
    factors,
    sellNow,
    store,
    anotherMandi,
  };
}
