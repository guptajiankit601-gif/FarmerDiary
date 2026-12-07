import {
  DiaryEntry,
  DistrictWeather,
  FarmerProfile,
  MandiPriceRecord,
  PlannerTask,
  WarehouseLot,
} from '@/data/types';
import { DISEASE_CASES } from '@/data/diseaseDatabase';
import { WAREHOUSE_DIRECTORY } from '@/data/warehouseDirectoryData';
import {
  CROP_NET_REALISATION_DEFAULTS,
  calculateNetRealisation,
  evaluateSellVsStoreVsAlternate,
} from '@/services/netRealisationEngine';
import { evaluateCropForSeason } from '@/services/seasonPlannerEngine';
import { formatINR } from '@/utils/formatters';

export interface DailyDecisionSummary {
  headline: string;
  recommendation: string;
  urgencyBadge: string;
  netMandiOpportunityINR: number;
  bestSprayWindow: string;
  dueTasksCount: number;
  highRiskStorageCount: number;
}

export function buildDailyDecisionBrief(params: {
  farmer: FarmerProfile;
  mandis: MandiPriceRecord[];
  weather: DistrictWeather;
  tasks: PlannerTask[];
  lots: WarehouseLot[];
}): DailyDecisionSummary {
  const { farmer, mandis, weather, tasks, lots } = params;

  const districtMandis = mandis.filter(
    (m) => m.district.toLowerCase() === farmer.district.toLowerCase(),
  );
  const topMandi =
    districtMandis.sort((a, b) => b.change7dPercent - a.change7dPercent)[0] ?? mandis[0];

  const optimalSlot = weather.hourlySpraySlots.find((slot) => slot.suitability === 'Optimal');
  const dueTasks = tasks.filter((t) => !t.completed);
  const riskLots = lots.filter((l) => l.spoilageRisk !== 'Low');

  const firstLot = lots[0];
  const lotQty = firstLot ? firstLot.quantityQuintals : 40;
  const netGain = topMandi
    ? Math.round((topMandi.modalPricePerQuintal - topMandi.transportPerQuintal) * lotQty)
    : 185000;

  return {
    headline: `${topMandi.commodity} up ${topMandi.change7dPercent}% at ${topMandi.mandiName} — ${
      topMandi.signal === 'SELL_NOW'
        ? 'Sell Grade-A today'
        : topMandi.signal === 'SPLIT_SELL'
          ? 'Split-sell 40% lot today'
          : 'Hold 7–10 days'
    }`,
    recommendation: topMandi.signalReason,
    urgencyBadge:
      weather.alertBanner?.level === 'warning' ? 'Weather Alert Active' : 'Today’s Action Brief',
    netMandiOpportunityINR: netGain,
    bestSprayWindow: optimalSlot
      ? `${optimalSlot.hourLabel} (${optimalSlot.windKmh} km/h wind)`
      : 'Check hourly forecast',
    dueTasksCount: dueTasks.length,
    highRiskStorageCount: riskLots.length,
  };
}

const CROP_SYNONYMS: { crop: string; terms: string[] }[] = [
  { crop: 'Wheat', terms: ['wheat', 'gehu', 'gehun', 'गेहूँ', 'गेहूं'] },
  { crop: 'Soybean', terms: ['soybean', 'soya', 'सोयाबीन'] },
  { crop: 'Gram', terms: ['gram', 'chana', 'chickpea', 'चना'] },
  { crop: 'Onion', terms: ['onion', 'pyaz', 'kanda', 'प्याज', 'कांदा'] },
  { crop: 'Potato', terms: ['potato', 'aloo', 'alu', 'आलू'] },
  { crop: 'Tomato', terms: ['tomato', 'tamatar', 'टमाटर'] },
  { crop: 'Garlic', terms: ['garlic', 'lahsun', 'लहसुन'] },
];

function detectCrop(queryLower: string, fallbackCrop: string): string {
  for (const entry of CROP_SYNONYMS) {
    if (entry.terms.some((t) => queryLower.includes(t))) {
      return entry.crop;
    }
  }
  return CROP_NET_REALISATION_DEFAULTS[fallbackCrop] ? fallbackCrop : 'Wheat';
}

function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export interface AssistantReply {
  text: string;
  intent: string;
  actionTag?: { label: string; route: string };
  secondaryActionTag?: { label: string; route: string };
}

export function generateAssistantResponse(
  query: string,
  context: {
    farmer: FarmerProfile;
    mandis: MandiPriceRecord[];
    weather: DistrictWeather;
    diary: DiaryEntry[];
    lots: WarehouseLot[];
    tasks: PlannerTask[];
  },
): AssistantReply {
  const q = query.toLowerCase();
  const { farmer, mandis, weather, diary, lots } = context;

  const replyInHindi = hasDevanagari(query) || (farmer.language !== 'EN' && !/^[a-z0-9\s.,?!₹%-]+$/i.test(query) ? true : false);
  const preferHindi = hasDevanagari(query) || farmer.language !== 'EN';
  const useHindi = hasDevanagari(query) ? true : replyInHindi || (preferHindi && q.includes('hindi'));

  const targetCrop = detectCrop(q, farmer.primaryCrops[0] ?? 'Wheat');

  // INTENT 7: Expenses (checked before Crop Planning so "season diary expenses" matches Expenses)
  if (
    q.includes('expense') ||
    q.includes('diary') ||
    q.includes('spend') ||
    q.includes('kharcha') ||
    q.includes('ledger') ||
    q.includes('खर्च') ||
    q.includes('डायरी') ||
    q.includes('हिसाब') ||
    q.includes('लागत')
  ) {
    const expensesOnly = diary.filter((d) => d.flow !== 'income');
    const totalExpense = expensesOnly.reduce((sum, d) => sum + d.amountINR, 0);
    const cropTotal = expensesOnly
      .filter((d) => d.crop.toLowerCase() === targetCrop.toLowerCase())
      .reduce((sum, d) => sum + d.amountINR, 0);

    if (useHindi) {
      return {
        intent: 'Expenses',
        text: `आपकी सीज़न खर्चा डायरी (${expensesOnly.length} प्रविष्टियाँ):\n• कुल दर्ज खर्च: ${formatINR(totalExpense)}\n• ${targetCrop} पर दर्ज खर्च: ${formatINR(cropTotal)}\nआप डायरी पेज पर नया खर्चा जोड़ सकते हैं, श्रेणी-वार ग्राफ़ देख सकते हैं और PDF रिपोर्ट प्रिंट कर सकते हैं।`,
        actionTag: { label: 'खर्चा डायरी खोलें', route: '/diary' },
      };
    }

    return {
      intent: 'Expenses',
      text: `From your Season Expense Diary (${expensesOnly.length} records stored locally):\n• Total recorded season spend: ${formatINR(totalExpense)}\n• Recorded spend on ${targetCrop}: ${formatINR(cropTotal)}\nYou can add/edit expenses, inspect category charts, or export a printable PDF report.`,
      actionTag: { label: 'Open Expense Diary', route: '/diary' },
    };
  }

  // INTENT 8: Warehouse (checked before Sell or Store so "warehouse" / "storage" never collides)
  if (
    q.includes('warehouse') ||
    q.includes('godown') ||
    q.includes('cold') ||
    q.includes('storage') ||
    q.includes('गोदाम') ||
    q.includes('भंडारण') ||
    q.includes('कोल्ड')
  ) {
    const wh =
      WAREHOUSE_DIRECTORY.find(
        (w) => w.district.toLowerCase() === weather.district.toLowerCase(),
      ) ?? WAREHOUSE_DIRECTORY[0];
    const storedValue = lots.reduce((s, l) => s + l.estimatedValueINR, 0);

    if (useHindi) {
      return {
        intent: 'Warehouse',
        text: `नज़दीकी सैंपल गोदाम — ${wh.hindiName} (${wh.district}, ${wh.distanceKm} किमी):\n• क्षमता: ${wh.totalCapacityMT} MT (${wh.availableCapacityMT} MT खाली)\n• किराया: ${formatINR(wh.pricePerTonPerMonthINR)}/टन/माह (${formatINR(wh.monthlyChargePerQuintalINR)}/क्विंटल/माह)\n• आपके पास वर्तमान में ${lots.length} भंडारित लॉट (${formatINR(storedValue)}) दर्ज हैं। गोदाम निर्देशिका से फ़ोन पर पूछताछ भेजें।`,
        actionTag: { label: 'गोदाम निर्देशिका खोलें', route: '/warehouse' },
      };
    }

    return {
      intent: 'Warehouse',
      text: `Sample storage option near ${wh.district}: ${wh.name} (${wh.distanceKm} km away, ${wh.availableCapacityMT}/${wh.totalCapacityMT} MT available).\n• Sample rate: ${formatINR(wh.pricePerTonPerMonthINR)}/ton/month (${formatINR(wh.monthlyChargePerQuintalINR)}/qtl/mo) • Yearly: ${formatINR(wh.yearlyChargePerTonINR)}/ton.\n• You also have ${lots.length} tracked stock lots (${formatINR(storedValue)}). Open the directory to view details or submit a demo enquiry.`,
      actionTag: { label: 'Open Warehouse Directory', route: '/warehouse' },
    };
  }

  // INTENT 3: Sell or Store (check before general mandi/profit)
  if (
    q.includes('sell') ||
    q.includes('store') ||
    q.includes('hold') ||
    q.includes('बेच') ||
    q.includes('स्टोर') ||
    q.includes('रुक') ||
    q.includes('रख')
  ) {
    const def = CROP_NET_REALISATION_DEFAULTS[targetCrop] ?? CROP_NET_REALISATION_DEFAULTS.Wheat;
    const evaluation = evaluateSellVsStoreVsAlternate(
      {
        crop: def.crop,
        quantityQuintals: def.quantityQuintals,
        mandiPricePerQuintal: def.mandiPricePerQuintal,
        commissionPct: def.commissionPct,
        mandiFeePct: def.mandiFeePct,
        shrinkagePct: def.shrinkagePct,
        transportCostPerQuintal: def.transportCostPerQuintal,
        loadingCostPerQuintal: def.loadingCostPerQuintal,
        unloadingCostPerQuintal: def.unloadingCostPerQuintal,
        otherExpensesPerQuintal: def.otherExpensesPerQuintal,
        seasonCultivationExpenses: def.seasonCultivationExpenses,
      },
      {
        monthsToStore: 1,
        storageCostPerQuintalPerMonth: def.storageCostPerQtlMonth,
        interestRatePctPerMonth: 1.0,
        extraStorageShrinkagePct: def.extraStorageShrinkagePct,
        expectedPriceLowPerQuintal: Math.round(def.mandiPricePerQuintal * def.futureLowMultiplier),
        expectedPriceHighPerQuintal: Math.round(def.mandiPricePerQuintal * def.futureHighMultiplier),
      },
      {
        mandiName: def.altMandiName,
        district: def.altMandiDistrict,
        alternatePricePerQuintal: def.altMandiPricePerQuintal,
        additionalTransportPerQuintal: def.additionalTransportPerQuintal,
      },
      def.isPerishable,
    );

    if (useHindi) {
      return {
        intent: 'Sell or Store',
        text: `${def.hindi} (${def.crop}, ${def.quantityQuintals} क्विंटल) के लिए बेचना बनाम भंडारण तुलना:\n• अभी बेचें: ${formatINR(evaluation.sellNow.estimatedProfitMid)} मुनाफ़ा (${formatINR(evaluation.sellNow.netPerQuintalMid)}/क्विंटल शुद्ध)\n• 1 माह स्टोर करें: ${formatINR(evaluation.store.estimatedProfitMid)} मुनाफ़ा\n• दूसरी मंडी (${def.altMandiName}): ${formatINR(evaluation.anotherMandi.estimatedProfitMid)} मुनाफ़ा\n\nनिर्णय सुझाव: ${evaluation.recommendedLabelHi} (भरोसा: ${evaluation.confidence})\n${evaluation.explanationHi}\n(नोट: यह नमूना अनुमान है — बेचने से पहले मंडी में भाव की पुष्टि करें।)`,
        actionTag: { label: 'शुद्ध मुनाफ़ा इंजन खोलें', route: '/profit' },
        secondaryActionTag: { label: 'मंडी भाव तुलना देखें', route: '/prices' },
      };
    }

    return {
      intent: 'Sell or Store',
      text: `Sell vs Store check for ${def.crop} (${def.quantityQuintals} qtl sample):\n• Sell Now: ${formatINR(evaluation.sellNow.estimatedProfitMid)} profit (${formatINR(evaluation.sellNow.netPerQuintalMid)}/qtl net)\n• Store 1 mo: ${formatINR(evaluation.store.estimatedProfitMid)} profit (after rent & interest)\n• ${def.altMandiName}: ${formatINR(evaluation.anotherMandi.estimatedProfitMid)} profit\n\nRecommendation: ${evaluation.recommendedLabelEn} (${evaluation.confidence} confidence)\n${evaluation.explanationEn}\n(Demo estimate only — confirm live mandi rate before selling.)`,
      actionTag: { label: 'Open Net Profit Engine', route: '/profit' },
      secondaryActionTag: { label: 'Compare Mandis', route: '/prices' },
    };
  }

  // INTENT 2: Net Profit
  if (
    q.includes('profit') ||
    q.includes('net') ||
    q.includes('realisation') ||
    q.includes('break') ||
    q.includes('commission') ||
    q.includes('मुनाफ़ा') ||
    q.includes('मुनाफा') ||
    q.includes('शुद्ध') ||
    q.includes('कमाई') ||
    q.includes('ब्रेक')
  ) {
    const def = CROP_NET_REALISATION_DEFAULTS[targetCrop] ?? CROP_NET_REALISATION_DEFAULTS.Wheat;
    const calc = calculateNetRealisation({
      crop: def.crop,
      quantityQuintals: def.quantityQuintals,
      mandiPricePerQuintal: def.mandiPricePerQuintal,
      commissionPct: def.commissionPct,
      mandiFeePct: def.mandiFeePct,
      shrinkagePct: def.shrinkagePct,
      transportCostPerQuintal: def.transportCostPerQuintal,
      loadingCostPerQuintal: def.loadingCostPerQuintal,
      unloadingCostPerQuintal: def.unloadingCostPerQuintal,
      otherExpensesPerQuintal: def.otherExpensesPerQuintal,
      seasonCultivationExpenses: def.seasonCultivationExpenses,
    });

    if (useHindi) {
      return {
        intent: 'Net Profit',
        text: `${def.hindi} (${def.crop}) के लिए शुद्ध मुनाफ़ा गणित (${def.quantityQuintals} क्विंटल @ ${formatINR(def.mandiPricePerQuintal)}/क्विंटल):\n• आढ़त (${def.commissionPct}%), मंडी शुल्क (${def.mandiFeePct}%), छीजन (${def.shrinkagePct}%), भाड़ा व पल्लेदारी घटाने के बाद शुद्ध प्राप्ति: ${formatINR(calc.netPerQuintal, true)}/क्विंटल\n• कुल सीज़न खर्च (${formatINR(def.seasonCultivationExpenses)}) घटाकर शुद्ध मुनाफ़ा: ${formatINR(calc.totalProfit)}\n• ब्रेक-ईवन भाव: ${formatINR(calc.breakEvenMandiPricePerQuintal)}/क्विंटल`,
        actionTag: { label: 'पूरा कैलकुलेटर खोलें', route: '/profit' },
      };
    }

    return {
      intent: 'Net Profit',
      text: `Net Realisation breakdown for ${def.crop} (${def.quantityQuintals} qtl at ${formatINR(def.mandiPricePerQuintal)}/qtl):\n• After ${def.commissionPct}% commission, ${def.mandiFeePct}% mandi fee, ${def.shrinkagePct}% shrinkage, and ₹${Math.round(calc.logisticsTotalPerQuintal)}/qtl transport+handling, your true Net/Qtl is ${formatINR(calc.netPerQuintal, true)}.\n• Total Profit after ${formatINR(def.seasonCultivationExpenses)} season cost: ${formatINR(calc.totalProfit)} (Break-even: ${formatINR(calc.breakEvenMandiPricePerQuintal)}/qtl).`,
      actionTag: { label: 'Open Net Profit Engine', route: '/profit' },
    };
  }

  // INTENT 1: Mandi Price
  if (
    q.includes('mandi') ||
    q.includes('price') ||
    q.includes('rate') ||
    q.includes('bhav') ||
    q.includes('मंडी') ||
    q.includes('भाव') ||
    q.includes('रेट') ||
    q.includes('दाम')
  ) {
    const matchedMandi =
      mandis.find((m) => m.commodity.toLowerCase() === targetCrop.toLowerCase()) ||
      mandis.find((m) => m.district.toLowerCase() === farmer.district.toLowerCase()) ||
      mandis[0];

    const netPerQtl = matchedMandi.modalPricePerQuintal - matchedMandi.transportPerQuintal;

    if (useHindi) {
      return {
        intent: 'Mandi Price',
        text: `${matchedMandi.mandiName} (${matchedMandi.district}) में ${matchedMandi.hindiCommodity} (${matchedMandi.variety}) का सैंपल मॉडल भाव ${formatINR(matchedMandi.modalPricePerQuintal)}/क्विंटल है (सीमा: ${formatINR(matchedMandi.minPricePerQuintal)}–${formatINR(matchedMandi.maxPricePerQuintal)}, 7-दिन बदलाव: ${matchedMandi.change7dPercent > 0 ? '+' : ''}${matchedMandi.change7dPercent}%)।\nभाड़ा (${formatINR(matchedMandi.transportPerQuintal)}/क्विंटल) घटाने के बाद अनुमानित शुद्ध भाव ${formatINR(netPerQtl)}/क्विंटल बैठता है।\n(यह नमूना डेटा है — बेचने से पहले मंडी भाव अवश्य जांचें।)`,
        actionTag: { label: 'सभी मंडियाँ व 6-माह चार्ट देखें', route: '/prices' },
      };
    }

    return {
      intent: 'Mandi Price',
      text: `Sample benchmark for ${matchedMandi.commodity} (${matchedMandi.variety}) at ${matchedMandi.mandiName}, ${matchedMandi.district}: Modal ${formatINR(matchedMandi.modalPricePerQuintal)}/qtl (Range: ${formatINR(matchedMandi.minPricePerQuintal)}–${formatINR(matchedMandi.maxPricePerQuintal)}, 7d change: ${matchedMandi.change7dPercent > 0 ? '+' : ''}${matchedMandi.change7dPercent}%).\nAfter ${formatINR(matchedMandi.transportPerQuintal)}/qtl freight, estimated net realization is ${formatINR(netPerQtl)}/qtl. (Sample prototype dataset.)`,
      actionTag: { label: 'Open Mandi Price Board', route: '/prices' },
    };
  }

  // INTENT 4: Crop Planning
  if (
    q.includes('plan') ||
    q.includes('season') ||
    q.includes('sow') ||
    q.includes('risk') ||
    q.includes('kharif') ||
    q.includes('rabi') ||
    q.includes('zaid') ||
    q.includes('योजना') ||
    q.includes('प्लान') ||
    q.includes('बुवाई') ||
    q.includes('जोखिम') ||
    q.includes('सीज़न') ||
    q.includes('फसल')
  ) {
    const season = q.includes('kharif') || q.includes('खरीफ') ? 'Kharif' : q.includes('zaid') || q.includes('ज़ायद') ? 'Zaid' : 'Rabi';
    const evalCrop = evaluateCropForSeason(targetCrop, {
      state: farmer.state,
      district: farmer.district,
      landSizeAcres: farmer.totalAcres,
      soilType: farmer.soilType,
      irrigation: farmer.irrigationSource,
      season,
      selectedCrops: [targetCrop],
    });

    if (useHindi) {
      return {
        intent: 'Crop Planning',
        text: `${farmer.district} में ${season} सीज़न (${farmer.totalAcres} एकड़, ${farmer.soilType}) के लिए ${evalCrop.hindiName} विश्लेषण (डेमो अनुमान):\n• सीज़न उपयुक्तता: ${evalCrop.seasonSuitability} • पानी ज़रूरत: ${evalCrop.waterRequirement}\n• अनुमानित लागत: ${formatINR(evalCrop.estimatedCostTotal)} • संभावित शुद्ध मुनाफ़ा: ${formatINR(evalCrop.netProfitRangeINR.low)}–${formatINR(evalCrop.netProfitRangeINR.high)}\n• जोखिम स्कोर: ${evalCrop.riskScore}/100 (${evalCrop.riskLevel} Risk, भरोसा: ${evalCrop.confidence})`,
        actionTag: { label: 'सीज़न प्लानर खोलें', route: '/planner' },
      };
    }

    return {
      intent: 'Crop Planning',
      text: `${season} Season Planner demo estimate for ${evalCrop.crop} on ${farmer.totalAcres} acres in ${farmer.district} (${farmer.soilType}):\n• Season Fit: ${evalCrop.seasonSuitability} • Water: ${evalCrop.waterRequirement}\n• Est. Cost: ${formatINR(evalCrop.estimatedCostTotal)} • Est. Net Profit Band: ${formatINR(evalCrop.netProfitRangeINR.low)}–${formatINR(evalCrop.netProfitRangeINR.high)}\n• Demo Risk Score: ${evalCrop.riskScore}/100 (${evalCrop.riskLevel}, ${evalCrop.confidence} confidence).`,
      actionTag: { label: 'Open Season Planner', route: '/planner' },
    };
  }

  // INTENT 5: Weather
  if (
    q.includes('weather') ||
    q.includes('rain') ||
    q.includes('wind') ||
    q.includes('spray') ||
    q.includes('fog') ||
    q.includes('मौसम') ||
    q.includes('बारिश') ||
    q.includes('हवा') ||
    q.includes('स्प्रे') ||
    q.includes('छिड़काव')
  ) {
    const optimalSlots = weather.hourlySpraySlots.filter((s) => s.suitability === 'Optimal');
    const slotText = optimalSlots.length
      ? optimalSlots.map((s) => `${s.hourLabel} (${s.windKmh} km/h)`).join(', ')
      : 'Check hourly radar';

    if (useHindi) {
      return {
        intent: 'Weather',
        text: `${weather.district} (${weather.state}) का मौसम सारांश:\n• तापमान: ${weather.currentTempC}°C • नमी: ${weather.humidityPercent}% • हवा: ${weather.windKmh} km/h • बारिश संभावना: ${weather.rainProbTodayPercent}%\n• आज का सुरक्षित स्प्रे समय: ${slotText}\n• सलाह: ${weather.dailyRecommendations[0] ?? weather.alertBanner?.message}`,
        actionTag: { label: 'मौसम व 7-दिन चार्ट देखें', route: '/weather' },
      };
    }

    return {
      intent: 'Weather',
      text: `Demo weather in ${weather.district}, ${weather.state}: ${weather.currentTempC}°C, ${weather.humidityPercent}% humidity, ${weather.windKmh} km/h wind, ${weather.rainProbTodayPercent}% rain probability.\nBest spray windows today: ${slotText}.\nAdvisory: ${weather.dailyRecommendations[0] ?? weather.alertBanner?.message}`,
      actionTag: { label: 'Open Weather Advisory', route: '/weather' },
    };
  }

  // INTENT 6: Disease
  if (
    q.includes('disease') ||
    q.includes('pest') ||
    q.includes('spot') ||
    q.includes('blight') ||
    q.includes('rust') ||
    q.includes('leaf') ||
    q.includes('रोग') ||
    q.includes('कीट') ||
    q.includes('पत्ती') ||
    q.includes('झुलसा') ||
    q.includes('रतुआ') ||
    q.includes('बीमारी')
  ) {
    const dis =
      DISEASE_CASES.find((d) => d.crop.toLowerCase() === targetCrop.toLowerCase()) ??
      DISEASE_CASES[0];

    if (useHindi) {
      return {
        intent: 'Disease',
        text: `${dis.crop} में प्रमुख रोग/कीट जानकारी — ${dis.diseaseName} (${dis.localName}):\n• जैविक उपाय: ${dis.organicTreatment}\n• रासायनिक जानकारी: ${dis.chemicalTreatment} (PHI: ${dis.preHarvestIntervalDays} दिन)\n• यदि लक्षण अस्पष्ट हों तो स्प्रे से पहले नज़दीकी KVK या कृषि विशेषज्ञ (1800-180-1551) से सलाह लें।`,
        actionTag: { label: 'पत्ती रोग जांच खोलें', route: '/disease' },
      };
    }

    return {
      intent: 'Disease',
      text: `Common ${dis.crop} reference — ${dis.diseaseName} (${dis.localName}):\n• Organic option: ${dis.organicTreatment}\n• Chemical info: ${dis.chemicalTreatment} (Wait ${dis.preHarvestIntervalDays} days PHI).\n• For uncertain symptoms or low-confidence leaf photos, consult your local Krishi Vigyan Kendra (1800-180-1551) before spraying.`,
      actionTag: { label: 'Open Disease Detection', route: '/disease' },
    };
  }

  // Default helpful partner prompt
  if (useHindi) {
    return {
      intent: 'Overview',
      text: `नमस्ते ${farmer.name.split(' ')[0]} जी! मैं FARMERDIARY आपका निर्णय साथी हूँ। आप मुझसे इन 8 विषयों पर हिन्दी या अंग्रेज़ी में पूछ सकते हैं:\n1. मंडी भाव • 2. शुद्ध मुनाफ़ा • 3. अभी बेचें या स्टोर करें • 4. फसल व सीज़न योजना • 5. मौसम व स्प्रे समय • 6. फसल रोग देखभाल • 7. सीज़न खर्चा डायरी • 8. गोदाम व भंडारण।\n\nनीचे दिए गए किसी भी सवाल पर टैप करें या माइक से बोलें।`,
      actionTag: { label: 'निर्णय डैशबोर्ड पर जाएँ', route: '/app' },
    };
  }

  return {
    intent: 'Overview',
    text: `Namaste ${farmer.name.split(' ')[0]} ji! I am FARMERDIARY, your farm decision partner for ${weather.district}. Ask me in Hindi or English about any of these 8 topics:\n1. Mandi prices • 2. Net profit & break-even • 3. Sell vs Store • 4. Crop planning & risk • 5. Weather & spray hours • 6. Crop disease & KVK care • 7. Season expenses • 8. Warehouses.\n\nTap a suggested question below or use the microphone button.`,
    actionTag: { label: 'Go to Farmer Dashboard', route: '/app' },
  };
}
