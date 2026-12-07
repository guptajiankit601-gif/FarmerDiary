import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ChatMessage,
  DiaryEntry,
  DiseaseScanHistory,
  FarmerProfile,
  FarmingType,
  FarmPlot,
  InputInventoryItem,
  LanguageCode,
  PlannerTask,
  ProfitScenario,
  WarehouseEnquiry,
  WarehouseLot,
} from '@/data/types';
import {
  DEMO_FARMER_PROFILE,
  INITIAL_CHAT_HISTORY,
  INITIAL_DIARY_ENTRIES,
  INITIAL_FARM_PLOTS,
  INITIAL_INPUT_STOCK,
  INITIAL_PROFIT_SCENARIOS,
  INITIAL_WAREHOUSE_LOTS,
} from '@/data/farmSeedData';
import { INITIAL_PLANNER_TASKS } from '@/data/cropsAndPlannerData';
import { MANDI_PRICES } from '@/data/indianStatesAndMandis';
import { WEATHER_BY_DISTRICT } from '@/data/weatherForecastData';
import {
  clearAllFarmerDiaryStorage,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '@/services/storageService';
import { generateAssistantResponse } from '@/services/decisionEngine';
import { createId } from '@/utils/formatters';

export interface LocalDemoAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  privacyAccepted: boolean;
  dpdpConsentAccepted: boolean;
  profile?: FarmerProfile;
}

export interface OnboardingPayload {
  name: string;
  state: string;
  district: string;
  village: string;
  language: LanguageCode;
  farmingType: FarmingType;
  primaryCrops: string[];
  totalAcres: number;
}

interface FarmerContextValue {
  farmer: FarmerProfile | null;
  activeFarmer: FarmerProfile;
  isAuthenticated: boolean;
  plots: FarmPlot[];
  diary: DiaryEntry[];
  tasks: PlannerTask[];
  warehouseLots: WarehouseLot[];
  warehouseEnquiries: WarehouseEnquiry[];
  inputStock: InputInventoryItem[];
  profitScenarios: ProfitScenario[];
  diseaseScans: DiseaseScanHistory[];
  chatMessages: ChatMessage[];
  selectedDistrict: string;
  toastMessage: string | null;
  loginAsDemo: () => void;
  enterGuestDemo: () => void;
  signupDemoAccount: (input: {
    name: string;
    email: string;
    password: string;
    privacyAccepted: boolean;
    dpdpConsentAccepted: boolean;
  }) => { ok: boolean; error?: string };
  loginDemoAccount: (
    email: string,
    password: string,
  ) => { ok: boolean; error?: string; needsOnboarding?: boolean };
  resetLocalDemoPassword: (
    email: string,
    newPassword: string,
  ) => { ok: boolean; message: string };
  completeOnboarding: (payload: OnboardingPayload) => void;
  loginWithCredentials: (phoneOrEmail: string, name?: string) => void;
  signupFarmer: (profile: Omit<FarmerProfile, 'id' | 'createdAt'>) => void;
  logout: () => void;
  updateLanguage: (lang: LanguageCode) => void;
  setSelectedDistrict: (district: string) => void;
  addDiaryEntry: (entry: Omit<DiaryEntry, 'id'>) => void;
  updateDiaryEntry: (id: string, updated: Omit<DiaryEntry, 'id'>) => void;
  deleteDiaryEntry: (id: string) => void;
  togglePlannerTask: (id: string) => void;
  addPlannerTask: (task: Omit<PlannerTask, 'id'>) => void;
  addWarehouseLot: (lot: Omit<WarehouseLot, 'id'>) => void;
  submitWarehouseEnquiry: (enquiry: Omit<WarehouseEnquiry, 'id' | 'submittedAt' | 'status'>) => void;
  toggleEnwrPledge: (lotId: string) => void;
  updateInputStockQty: (id: string, delta: number) => void;
  saveProfitScenario: (scenario: Omit<ProfitScenario, 'id' | 'savedAt'>) => void;
  addDiseaseScan: (scan: Omit<DiseaseScanHistory, 'id' | 'scannedAt'>) => void;
  sendChatMessage: (text: string) => void;
  clearChatHistory: () => void;
  resetDemoData: () => void;
  showToast: (msg: string) => void;
}

const FarmerContext = createContext<FarmerContextValue | undefined>(undefined);

export const FarmerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [farmer, setFarmer] = useState<FarmerProfile | null>(() =>
    readStorage<FarmerProfile | null>(STORAGE_KEYS.USER, null),
  );
  const [guestLang, setGuestLang] = useState<LanguageCode>(() =>
    readStorage<LanguageCode>(STORAGE_KEYS.GUEST_LANG, 'HI'),
  );
  const [plots, setPlots] = useState<FarmPlot[]>(() =>
    readStorage<FarmPlot[]>(STORAGE_KEYS.PLOTS, INITIAL_FARM_PLOTS),
  );
  const [diary, setDiary] = useState<DiaryEntry[]>(() =>
    readStorage<DiaryEntry[]>(STORAGE_KEYS.DIARY, INITIAL_DIARY_ENTRIES),
  );
  const [tasks, setTasks] = useState<PlannerTask[]>(() =>
    readStorage<PlannerTask[]>(STORAGE_KEYS.PLANNER, INITIAL_PLANNER_TASKS),
  );
  const [warehouseLots, setWarehouseLots] = useState<WarehouseLot[]>(() =>
    readStorage<WarehouseLot[]>(STORAGE_KEYS.WAREHOUSE_LOTS, INITIAL_WAREHOUSE_LOTS),
  );
  const [warehouseEnquiries, setWarehouseEnquiries] = useState<WarehouseEnquiry[]>(() =>
    readStorage<WarehouseEnquiry[]>(STORAGE_KEYS.WAREHOUSE_ENQUIRIES, []),
  );
  const [inputStock, setInputStock] = useState<InputInventoryItem[]>(() =>
    readStorage<InputInventoryItem[]>(STORAGE_KEYS.INPUT_STOCK, INITIAL_INPUT_STOCK),
  );
  const [profitScenarios, setProfitScenarios] = useState<ProfitScenario[]>(() =>
    readStorage<ProfitScenario[]>(STORAGE_KEYS.SAVED_PROFIT_SCENARIOS, INITIAL_PROFIT_SCENARIOS),
  );
  const [diseaseScans, setDiseaseScans] = useState<DiseaseScanHistory[]>(() =>
    readStorage<DiseaseScanHistory[]>(STORAGE_KEYS.DISEASE_SCANS, []),
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readStorage<ChatMessage[]>(STORAGE_KEYS.CHAT_HISTORY, INITIAL_CHAT_HISTORY),
  );
  const [selectedDistrict, setSelectedDistrictState] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.SELECTED_DISTRICT, 'Nashik'),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => writeStorage(STORAGE_KEYS.USER, farmer), [farmer]);
  useEffect(() => writeStorage(STORAGE_KEYS.GUEST_LANG, guestLang), [guestLang]);
  useEffect(() => writeStorage(STORAGE_KEYS.PLOTS, plots), [plots]);
  useEffect(() => writeStorage(STORAGE_KEYS.DIARY, diary), [diary]);
  useEffect(() => writeStorage(STORAGE_KEYS.PLANNER, tasks), [tasks]);
  useEffect(() => writeStorage(STORAGE_KEYS.WAREHOUSE_LOTS, warehouseLots), [warehouseLots]);
  useEffect(
    () => writeStorage(STORAGE_KEYS.WAREHOUSE_ENQUIRIES, warehouseEnquiries),
    [warehouseEnquiries],
  );
  useEffect(() => writeStorage(STORAGE_KEYS.INPUT_STOCK, inputStock), [inputStock]);
  useEffect(
    () => writeStorage(STORAGE_KEYS.SAVED_PROFIT_SCENARIOS, profitScenarios),
    [profitScenarios],
  );
  useEffect(() => writeStorage(STORAGE_KEYS.DISEASE_SCANS, diseaseScans), [diseaseScans]);
  useEffect(() => writeStorage(STORAGE_KEYS.CHAT_HISTORY, chatMessages), [chatMessages]);
  useEffect(
    () => writeStorage(STORAGE_KEYS.SELECTED_DISTRICT, selectedDistrict),
    [selectedDistrict],
  );

  const activeFarmer: FarmerProfile = farmer ?? {
    ...DEMO_FARMER_PROFILE,
    language: guestLang,
  };

  const loginAsDemo = () => {
    const demoProfile: FarmerProfile = {
      ...DEMO_FARMER_PROFILE,
      language: guestLang,
      isGuestDemo: true,
    };
    setFarmer(demoProfile);
    setPlots(INITIAL_FARM_PLOTS);
    setSelectedDistrictState(demoProfile.district);
    showToast(`डेमो किसान प्रोफ़ाइल सक्रिय: ${demoProfile.name}`);
  };

  const enterGuestDemo = () => {
    setFarmer(null);
    setPlots(INITIAL_FARM_PLOTS);
    setSelectedDistrictState(DEMO_FARMER_PROFILE.district);
    showToast('अतिथि डेमो मोड शुरू — सभी 7 टूल बिना साइन-अप के उपलब्ध हैं');
  };

  const signupDemoAccount = (input: {
    name: string;
    email: string;
    password: string;
    privacyAccepted: boolean;
    dpdpConsentAccepted: boolean;
  }): { ok: boolean; error?: string } => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const accounts = readStorage<LocalDemoAccount[]>(STORAGE_KEYS.ACCOUNTS, []);
    if (accounts.some((a) => a.email === normalizedEmail)) {
      return {
        ok: false,
        error: 'यह ईमेल पहले से डेमो खाते में दर्ज है। कृपया लॉग इन करें या दूसरा ईमेल चुनें।',
      };
    }

    const initialProfile: FarmerProfile = {
      ...DEMO_FARMER_PROFILE,
      id: createId('farmer'),
      name: input.name.trim(),
      email: normalizedEmail,
      phone: '+91 98230 00000',
      language: guestLang,
      privacyAccepted: input.privacyAccepted,
      dpdpConsentAccepted: input.dpdpConsentAccepted,
      onboardingCompleted: false,
      isGuestDemo: false,
      createdAt: new Date().toISOString(),
    };

    const nextAccount: LocalDemoAccount = {
      id: initialProfile.id,
      name: input.name.trim(),
      email: normalizedEmail,
      password: input.password,
      privacyAccepted: input.privacyAccepted,
      dpdpConsentAccepted: input.dpdpConsentAccepted,
      profile: initialProfile,
    };

    writeStorage(STORAGE_KEYS.ACCOUNTS, [...accounts, nextAccount]);
    setFarmer(initialProfile);
    showToast(`स्वागत है ${input.name.trim()}! अब अपने खेत की जानकारी भरें।`);
    return { ok: true };
  };

  const loginDemoAccount = (
    email: string,
    password: string,
  ): { ok: boolean; error?: string; needsOnboarding?: boolean } => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage<LocalDemoAccount[]>(STORAGE_KEYS.ACCOUNTS, []);
    const matched = accounts.find((a) => a.email === normalizedEmail);

    if (matched) {
      if (matched.password !== password) {
        return {
          ok: false,
          error: 'पासवर्ड मेल नहीं खा रहा। नीचे "Forgot password" से रीसेट करें या Guest Demo आज़माएँ।',
        };
      }
      const profile: FarmerProfile = matched.profile ?? {
        ...DEMO_FARMER_PROFILE,
        id: matched.id,
        name: matched.name,
        email: matched.email,
        isGuestDemo: false,
      };
      setFarmer(profile);
      setGuestLang(profile.language);
      setSelectedDistrictState(
        WEATHER_BY_DISTRICT[profile.district] ? profile.district : 'Nashik',
      );
      showToast(`पुनः स्वागत है, ${profile.name}`);
      return { ok: true, needsOnboarding: !profile.onboardingCompleted };
    }

    // Built-in demo email login
    if (normalizedEmail === DEMO_FARMER_PROFILE.email?.toLowerCase()) {
      const demoUser: FarmerProfile = { ...DEMO_FARMER_PROFILE, isGuestDemo: false };
      setFarmer(demoUser);
      setSelectedDistrictState(demoUser.district);
      showToast(`स्वागत है, ${demoUser.name}`);
      return { ok: true, needsOnboarding: false };
    }

    return {
      ok: false,
      error:
        'इस ब्राउज़र में यह ईमेल नहीं मिला। नया खाता बनाएँ या "Try Guest Demo" चुनें।',
    };
  };

  const resetLocalDemoPassword = (
    email: string,
    newPassword: string,
  ): { ok: boolean; message: string } => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage<LocalDemoAccount[]>(STORAGE_KEYS.ACCOUNTS, []);
    const idx = accounts.findIndex((a) => a.email === normalizedEmail);
    if (idx === -1) {
      return {
        ok: false,
        message: 'यह ईमेल स्थानीय डेमो सूची में नहीं मिला। नया खाता बनाएँ या Guest Demo इस्तेमाल करें।',
      };
    }
    const updated = [...accounts];
    updated[idx] = { ...updated[idx], password: newPassword };
    writeStorage(STORAGE_KEYS.ACCOUNTS, updated);
    showToast('डेमो पासवर्ड स्थानीय ब्राउज़र में अपडेट हो गया');
    return {
      ok: true,
      message: 'पासवर्ड सफलतापूर्वक बदल दिया गया। अब आप नए पासवर्ड से लॉग इन कर सकते हैं।',
    };
  };

  const completeOnboarding = (payload: OnboardingPayload) => {
    const base = farmer ?? {
      ...DEMO_FARMER_PROFILE,
      id: createId('farmer'),
      createdAt: new Date().toISOString(),
    };
    const updatedProfile: FarmerProfile = {
      ...base,
      name: payload.name.trim() || base.name,
      state: payload.state,
      district: payload.district,
      village: payload.village.trim() || payload.district,
      language: payload.language,
      farmingType: payload.farmingType,
      primaryCrops: payload.primaryCrops.length > 0 ? payload.primaryCrops : ['Wheat'],
      totalAcres: payload.totalAcres > 0 ? payload.totalAcres : 2,
      onboardingCompleted: true,
      isGuestDemo: false,
    };

    setFarmer(updatedProfile);
    setGuestLang(updatedProfile.language);

    if (WEATHER_BY_DISTRICT[payload.district]) {
      setSelectedDistrictState(payload.district);
    }

    // Update linked account in localStorage if present
    if (updatedProfile.email) {
      const accounts = readStorage<LocalDemoAccount[]>(STORAGE_KEYS.ACCOUNTS, []);
      const nextAccounts = accounts.map((a) =>
        a.email === updatedProfile.email?.toLowerCase()
          ? { ...a, name: updatedProfile.name, profile: updatedProfile }
          : a,
      );
      writeStorage(STORAGE_KEYS.ACCOUNTS, nextAccounts);
    }

    // Sync first plot with primary crop & acreage so dashboard stays personal
    const cropShares = updatedProfile.primaryCrops;
    const perPlotAcres = Number((updatedProfile.totalAcres / cropShares.length).toFixed(1));
    const generatedPlots: FarmPlot[] = cropShares.map((crop, idx) => ({
      id: createId(`plot_${idx}`),
      name: `${updatedProfile.village} Plot #${idx + 1} (${perPlotAcres} ac)`,
      crop,
      variety: crop === 'Wheat' ? 'HD-3086' : crop === 'Onion' ? 'Red Nashik' : 'Local Improved',
      season: crop === 'Soybean' || crop === 'Cotton' ? 'Kharif' : 'Rabi',
      acres: perPlotAcres,
      sowingDate: '2026-11-05',
      expectedHarvestDate: '2027-03-15',
      stage: 'Active Growth Stage',
      healthStatus: idx === 0 ? 'Healthy' : 'Watch',
    }));
    setPlots(generatedPlots);

    showToast(`खेत प्रोफ़ाइल तैयार है — ${updatedProfile.village}, ${updatedProfile.district}`);
  };

  const loginWithCredentials = (phoneOrEmail: string, name?: string) => {
    const existing = readStorage<FarmerProfile | null>(STORAGE_KEYS.USER, null);
    if (existing && (existing.phone === phoneOrEmail || existing.email === phoneOrEmail)) {
      setFarmer(existing);
      setSelectedDistrictState(existing.district);
      showToast(`Welcome back, ${existing.name}`);
      return;
    }
    const profile: FarmerProfile = {
      ...DEMO_FARMER_PROFILE,
      id: createId('farmer'),
      name: name?.trim() || DEMO_FARMER_PROFILE.name,
      phone: phoneOrEmail.includes('@') ? '+91 98230 44129' : phoneOrEmail,
      email: phoneOrEmail.includes('@') ? phoneOrEmail : undefined,
      createdAt: new Date().toISOString(),
    };
    setFarmer(profile);
    showToast(`Welcome to FARMERDIARY, ${profile.name}`);
  };

  const signupFarmer = (profileInput: Omit<FarmerProfile, 'id' | 'createdAt'>) => {
    const newProfile: FarmerProfile = {
      ...profileInput,
      id: createId('farmer'),
      onboardingCompleted: true,
      createdAt: new Date().toISOString(),
    };
    setFarmer(newProfile);
    setGuestLang(newProfile.language);
    setSelectedDistrictState(
      WEATHER_BY_DISTRICT[profileInput.district] ? profileInput.district : 'Nashik',
    );
    showToast(`Farm workspace created for ${newProfile.name}`);
  };

  const logout = () => {
    setFarmer(null);
    showToast('लॉग आउट सफल — आप अतिथि डेमो के रूप में जारी रख सकते हैं');
  };

  const updateLanguage = (lang: LanguageCode) => {
    setGuestLang(lang);
    if (farmer) {
      setFarmer({ ...farmer, language: lang });
    }
    showToast(lang === 'HI' ? 'भाषा: हिन्दी (HI) सेट की गई' : `Language set to ${lang}`);
  };

  const setSelectedDistrict = (district: string) => {
    setSelectedDistrictState(district);
  };

  const addDiaryEntry = (entry: Omit<DiaryEntry, 'id'>) => {
    const created: DiaryEntry = { ...entry, id: createId('diary') };
    setDiary((prev) => [created, ...prev]);
    showToast(
      activeFarmer.language === 'EN'
        ? `Added "${entry.title}" to Expense Diary`
        : `खर्चा डायरी में जोड़ा गया: "${entry.title}"`,
    );
  };

  const updateDiaryEntry = (id: string, updated: Omit<DiaryEntry, 'id'>) => {
    setDiary((prev) =>
      prev.map((item) => (item.id === id ? { ...updated, id } : item)),
    );
    showToast(
      activeFarmer.language === 'EN'
        ? `Updated "${updated.title}"`
        : `खर्चा अपडेट किया गया: "${updated.title}"`,
    );
  };

  const deleteDiaryEntry = (id: string) => {
    setDiary((prev) => prev.filter((item) => item.id !== id));
    showToast(
      activeFarmer.language === 'EN'
        ? 'Expense record deleted'
        : 'खर्चा रिकॉर्ड हटाया गया',
    );
  };

  const togglePlannerTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const addPlannerTask = (task: Omit<PlannerTask, 'id'>) => {
    setTasks((prev) => [{ ...task, id: createId('task') }, ...prev]);
    showToast(`सीज़न प्लानर में जोड़ा गया: "${task.title}"`);
  };

  const addWarehouseLot = (lot: Omit<WarehouseLot, 'id'>) => {
    setWarehouseLots((prev) => [{ ...lot, id: createId('lot') }, ...prev]);
    showToast(`${lot.quantityQuintals} क्विंटल ${lot.commodity} गोदाम में जोड़ा गया`);
  };

  const submitWarehouseEnquiry = (
    enquiry: Omit<WarehouseEnquiry, 'id' | 'submittedAt' | 'status'>,
  ) => {
    const next: WarehouseEnquiry = {
      ...enquiry,
      id: createId('enq'),
      submittedAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'Enquiry Saved (Demo)',
    };
    setWarehouseEnquiries((prev) => [next, ...prev]);
    showToast(
      activeFarmer.language === 'EN'
        ? `Storage enquiry saved for ${enquiry.warehouseName}`
        : `${enquiry.warehouseName} के लिए पूछताछ सहेजी गई`,
    );
  };

  const toggleEnwrPledge = (lotId: string) => {
    setWarehouseLots((prev) =>
      prev.map((lot) =>
        lot.id === lotId ? { ...lot, enwrPledged: !lot.enwrPledged } : lot,
      ),
    );
    showToast('e-NWR स्थिति अपडेट की गई');
  };

  const updateInputStockQty = (id: string, delta: number) => {
    setInputStock((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantityRemaining: Math.max(
                0,
                Number((item.quantityRemaining + delta).toFixed(1)),
              ),
            }
          : item,
      ),
    );
  };

  const saveProfitScenario = (scenario: Omit<ProfitScenario, 'id' | 'savedAt'>) => {
    const next: ProfitScenario = {
      ...scenario,
      id: createId('prof'),
      savedAt: new Date().toISOString().slice(0, 10),
    };
    setProfitScenarios((prev) => [next, ...prev]);
    showToast(
      activeFarmer.language === 'EN'
        ? `Saved net profit scenario for ${scenario.crop}`
        : `${scenario.crop} का मुनाफ़ा परिदृश्य सहेजा गया`,
    );
  };

  const addDiseaseScan = (scan: Omit<DiseaseScanHistory, 'id' | 'scannedAt'>) => {
    const next: DiseaseScanHistory = {
      ...scan,
      id: createId('scan'),
      scannedAt: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setDiseaseScans((prev) => [next, ...prev]);
  };

  const sendChatMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: createId('usr'),
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
    };

    const districtWeather =
      WEATHER_BY_DISTRICT[selectedDistrict] ?? WEATHER_BY_DISTRICT.Nashik;

    const reply = generateAssistantResponse(trimmed, {
      farmer: activeFarmer,
      mandis: MANDI_PRICES,
      weather: districtWeather,
      diary,
      lots: warehouseLots,
      tasks,
    });

    const aiMsg: ChatMessage = {
      id: createId('ai'),
      role: 'assistant',
      text: reply.text,
      timestamp: nowTime,
      intent: reply.intent,
      actionTag: reply.actionTag,
      secondaryActionTag: reply.secondaryActionTag,
    };

    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const clearChatHistory = () => {
    setChatMessages(INITIAL_CHAT_HISTORY);
    showToast('नई बातचीत शुरू हुई');
  };

  const resetDemoData = () => {
    clearAllFarmerDiaryStorage();
    setFarmer(DEMO_FARMER_PROFILE);
    setGuestLang('HI');
    setPlots(INITIAL_FARM_PLOTS);
    setDiary(INITIAL_DIARY_ENTRIES);
    setTasks(INITIAL_PLANNER_TASKS);
    setWarehouseLots(INITIAL_WAREHOUSE_LOTS);
    setWarehouseEnquiries([]);
    setInputStock(INITIAL_INPUT_STOCK);
    setProfitScenarios(INITIAL_PROFIT_SCENARIOS);
    setDiseaseScans([]);
    setChatMessages(INITIAL_CHAT_HISTORY);
    setSelectedDistrictState('Nashik');
    showToast('डेमो डेटा रीसेट हो गया');
  };

  return (
    <FarmerContext.Provider
      value={{
        farmer,
        activeFarmer,
        isAuthenticated: Boolean(farmer),
        plots,
        diary,
        tasks,
        warehouseLots,
        warehouseEnquiries,
        inputStock,
        profitScenarios,
        diseaseScans,
        chatMessages,
        selectedDistrict,
        toastMessage,
        loginAsDemo,
        enterGuestDemo,
        signupDemoAccount,
        loginDemoAccount,
        resetLocalDemoPassword,
        completeOnboarding,
        loginWithCredentials,
        signupFarmer,
        logout,
        updateLanguage,
        setSelectedDistrict,
        addDiaryEntry,
        updateDiaryEntry,
        deleteDiaryEntry,
        togglePlannerTask,
        addPlannerTask,
        addWarehouseLot,
        submitWarehouseEnquiry,
        toggleEnwrPledge,
        updateInputStockQty,
        saveProfitScenario,
        addDiseaseScan,
        sendChatMessage,
        clearChatHistory,
        resetDemoData,
        showToast,
      }}
    >
      {children}
    </FarmerContext.Provider>
  );
};

export function useFarmer() {
  const ctx = useContext(FarmerContext);
  if (!ctx) {
    throw new Error('useFarmer must be used inside FarmerProvider');
  }
  return ctx;
}
