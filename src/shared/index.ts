export type Kopiyky = number;
export type CurrencyCode = 'UAH' | 'USD' | 'EUR';
export type TransactionSource = 'monobank' | 'scanner' | 'manual';
export type FopGroup = 1 | 2 | 3;
export type FopLimitAlertLevel = 80 | 90 | 95 | 100 | null;

export interface TransactionDto {
  id: string;
  userId: string;
  externalId?: string | null;
  source: TransactionSource;
  amountKopiyky: number;
  currency: CurrencyCode;
  uahEquivalentKopiyky: number;
  description: string;
  occurredAt: string;
}

export interface FopLimitProgress {
  limitKopiyky: Kopiyky;
  usedKopiyky: Kopiyky;
  remainingKopiyky: Kopiyky;
  usagePercent: number;
  alertLevel: FopLimitAlertLevel;
}

export interface FopTaxesResult {
  singleTaxKopiyky: Kopiyky;
  militaryTaxKopiyky: Kopiyky;
  esvKopiyky: Kopiyky;
  totalTaxKopiyky: Kopiyky;
}

export const SUPPORTED_FOP_YEARS = [2025, 2026] as const;

export function isSupportedFopYear(year: number): boolean {
  return Number.isSafeInteger(year) && (SUPPORTED_FOP_YEARS as readonly number[]).includes(year);
}

export function getDefaultFopYear(now: Date = new Date()): number {
  const currentYear = now.getUTCFullYear();
  if (isSupportedFopYear(currentYear)) {
    return currentYear;
  }
  return SUPPORTED_FOP_YEARS[SUPPORTED_FOP_YEARS.length - 1] ?? 2026;
}

export function assertKopiyky(value: number): Kopiyky {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Expected safe integer kopiyky, got: ${value}`);
  }
  return value;
}

export function uahToKopiyky(uah: number): Kopiyky {
  return assertKopiyky(Math.round(uah * 100));
}

export function kopiykyToUah(kopiyky: Kopiyky): number {
  assertKopiyky(kopiyky);
  return kopiyky / 100;
}

export function formatUah(kopiyky: Kopiyky): string {
  const value = kopiykyToUah(kopiyky);
  return `${value.toFixed(2)} ₴`;
}
