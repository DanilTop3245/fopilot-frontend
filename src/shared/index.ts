export type Kopiyky = number;
export type CurrencyCode = 'UAH' | 'USD' | 'EUR';
export type TransactionSource = 'monobank' | 'scanner' | 'manual';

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
