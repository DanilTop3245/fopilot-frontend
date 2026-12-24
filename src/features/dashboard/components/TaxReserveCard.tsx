import { formatUah } from '../../../shared/index.js';
import type { DashboardPeriod, DashboardSummaryDto } from '../api/dashboard.api.js';

interface TaxReserveCardProps {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  taxReserve: DashboardSummaryDto['taxReserve'];
}

const PERIOD_OPTIONS: Array<{ value: DashboardPeriod; label: string }> = [
  { value: 'month', label: 'Місяць' },
  { value: 'quarter', label: 'Квартал' },
  { value: 'year', label: 'Рік' },
];

export function TaxReserveCard({ period, onPeriodChange, taxReserve }: TaxReserveCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Відкласти на податки
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700">{taxReserve.periodLabel}</p>
          </div>

          <div
            className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Період розрахунку податків"
          >
            {PERIOD_OPTIONS.map((option) => {
              const active = period === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onPeriodChange(option.value)}
                  className={`rounded-sm px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-white text-slate-900 ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatUah(taxReserve.totalTaxKopiyky)}
        </p>

        <dl className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-600">Єдиний податок (ЄП)</dt>
            <dd className="font-medium text-slate-900 tabular-nums">
              {formatUah(taxReserve.singleTaxKopiyky)}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-600">Військовий збір (ВЗ)</dt>
            <dd className="font-medium text-slate-900 tabular-nums">
              {formatUah(taxReserve.militaryTaxKopiyky)}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-600">ЄСВ ({taxReserve.monthsCount} міс.)</dt>
            <dd className="font-medium text-slate-900 tabular-nums">
              {formatUah(taxReserve.esvKopiyky)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>База доходу за період</span>
        <span className="font-medium text-slate-700 tabular-nums">
          {formatUah(taxReserve.periodIncomeKopiyky)}
        </span>
      </div>
    </article>
  );
}
