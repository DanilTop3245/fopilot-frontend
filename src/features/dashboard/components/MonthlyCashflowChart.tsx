import { formatUah } from '../../../shared/index.js';
import type { DashboardSummaryDto } from '../api/dashboard.api.js';

interface MonthlyCashflowChartProps {
  year: number;
  items: DashboardSummaryDto['monthlyBreakdown'];
}

const MONTH_LABELS = [
  'Січ',
  'Лют',
  'Бер',
  'Кві',
  'Тра',
  'Чер',
  'Лип',
  'Сер',
  'Вер',
  'Жов',
  'Лис',
  'Гру',
];

export function MonthlyCashflowChart({ year, items }: MonthlyCashflowChartProps) {
  const maxValue = items.reduce(
    (max, item) => Math.max(max, item.incomeKopiyky, item.expenseKopiyky),
    0,
  );

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Грошовий потік · {year}
          </p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">
            Доходи та витрати по місяцях
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
            Доходи
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
            Витрати
          </span>
        </div>
      </div>

      {maxValue === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
          За {year} рік ще немає транзакцій для побудови графіка.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto pb-1">
          <div className="grid min-w-[540px] grid-cols-12 items-end gap-2">
            {items.map((item) => {
              const label = MONTH_LABELS[item.month - 1] ?? String(item.month);
              const incomeHeight =
                item.incomeKopiyky > 0
                  ? Math.max(4, Math.round((item.incomeKopiyky / maxValue) * 100))
                  : 0;
              const expenseHeight =
                item.expenseKopiyky > 0
                  ? Math.max(4, Math.round((item.expenseKopiyky / maxValue) * 100))
                  : 0;

              const tooltip = `${label} ${year}\nДохід: ${formatUah(item.incomeKopiyky)}\nВитрати: ${formatUah(item.expenseKopiyky)}\nЧистий: ${formatUah(item.netKopiyky)}`;

              return (
                <div key={item.month} className="flex flex-col items-center gap-2" title={tooltip}>
                  <div className="flex h-40 w-full items-end justify-center gap-1 border-b border-slate-200 px-1 pb-1">
                    <div
                      className="w-2.5 rounded-t-xs bg-emerald-600 transition-all duration-300"
                      style={{ height: `${incomeHeight}%` }}
                    />
                    <div
                      className="w-2.5 rounded-t-xs bg-rose-500 transition-all duration-300"
                      style={{ height: `${expenseHeight}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}
