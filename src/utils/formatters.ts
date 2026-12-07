/**
 * Formats a number in Indian Rupee (INR) currency style (lakhs/crores grouping).
 */
export function formatINR(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

/**
 * Formats numbers using Indian numbering system (e.g. 1,25,400).
 */
export function formatIndianNumber(value: number, maxDecimals = 1): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

/**
 * Formats an ISO date string into a readable Indian short date (e.g. "07 Dec 2026").
 */
export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

/**
 * Formats relative percentage delta with explicit sign.
 */
export function formatDeltaPercent(delta: number): string {
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(1)}%`;
}

/**
 * Generates a unique short ID for localStorage records.
 */
export function createId(prefix = 'fd'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
