const STORAGE_PREFIX = 'farmerdiary_v1_';

export const STORAGE_KEYS = {
  USER: `${STORAGE_PREFIX}user`,
  ACCOUNTS: `${STORAGE_PREFIX}accounts`,
  GUEST_LANG: `${STORAGE_PREFIX}guest_lang`,
  PLOTS: `${STORAGE_PREFIX}plots`,
  DIARY: `${STORAGE_PREFIX}diary`,
  PLANNER: `${STORAGE_PREFIX}planner`,
  WAREHOUSE_LOTS: `${STORAGE_PREFIX}warehouse_lots`,
  WAREHOUSE_ENQUIRIES: `${STORAGE_PREFIX}warehouse_enquiries`,
  INPUT_STOCK: `${STORAGE_PREFIX}input_stock`,
  SAVED_PROFIT_SCENARIOS: `${STORAGE_PREFIX}profit_scenarios`,
  DISEASE_SCANS: `${STORAGE_PREFIX}disease_scans`,
  CHAT_HISTORY: `${STORAGE_PREFIX}chat_history`,
  SELECTED_DISTRICT: `${STORAGE_PREFIX}district`,
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function clearAllFarmerDiaryStorage(): void {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach((key) => removeStorage(key));
}
