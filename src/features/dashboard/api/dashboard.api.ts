import { useQuery } from '@tanstack/react-query';
import { API_BASE_URL } from '../../../lib/api-client.js';
import type {
  FopGroup,
  FopLimitProgress,
  FopTaxesResult,
  Kopiyky,
} from '../../../shared/index.js';

export type DashboardPeriod = 'month' | 'quarter' | 'year';

export interface MonthlyBreakdownItem {
  month: number;
  incomeKopiyky: Kopiyky;
  expenseKopiyky: Kopiyky;
  netKopiyky: Kopiyky;
}

export interface DashboardTaxReserve extends FopTaxesResult {
  period: DashboardPeriod;
  periodLabel: string;
  monthsCount: number;
  periodIncomeKopiyky: Kopiyky;
}

export interface DashboardSummaryDto {
  year: number;
  fopGroup: FopGroup;
  hasMonobankToken: boolean;
  transactionsCount: number;
  annualIncomeKopiyky: Kopiyky;
  annualExpenseKopiyky: Kopiyky;
  netAnnualKopiyky: Kopiyky;
  limitProgress: FopLimitProgress;
  taxReserve: DashboardTaxReserve;
  monthlyBreakdown: MonthlyBreakdownItem[];
}

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (year: number, period: DashboardPeriod) =>
    [...dashboardKeys.all, 'summary', year, period] as const,
};

async function fetchDashboardSummary(
  year: number,
  period: DashboardPeriod,
): Promise<DashboardSummaryDto> {
  const params = new URLSearchParams({ year: String(year), period });
  const res = await fetch(`${API_BASE_URL}/api/dashboard?${params.toString()}`, {
    credentials: 'include',
  });

  if (!res.ok) {
    const data: unknown = await res.json().catch(() => null);
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : 'Не вдалося завантажити дані дашборду';
    throw new Error(message);
  }

  const data = (await res.json()) as { summary: DashboardSummaryDto };
  return data.summary;
}

export function useDashboardSummary(year: number, period: DashboardPeriod) {
  return useQuery({
    queryKey: dashboardKeys.summary(year, period),
    queryFn: () => fetchDashboardSummary(year, period),
  });
}
