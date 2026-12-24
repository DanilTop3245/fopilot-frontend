import { formatUah, getDefaultFopYear, SUPPORTED_FOP_YEARS } from '../../../shared/index.js';
import { useState } from 'react';
import { useDashboardSummary, type DashboardPeriod } from '../api/dashboard.api.js';
import { FopLimitCard } from './FopLimitCard.js';
import { MonthlyCashflowChart } from './MonthlyCashflowChart.js';
import { TaxReserveCard } from './TaxReserveCard.js';

export function DashboardSection() {
  const [year, setYear] = useState<number>(() => getDefaultFopYear());
  const [period, setPeriod] = useState<DashboardPeriod>('quarter');

  const { data, isLoading, isError, error, refetch } = useDashboardSummary(year, period);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Дашборд</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Зведення доходів, ліміту ФОП та податкового резерву.
          </p>
        </div>

        <div
          className="inline-flex rounded-md border border-slate-200 bg-white p-0.5"
          role="group"
          aria-label="Рік звітності"
        >
          {SUPPORTED_FOP_YEARS.map((itemYear) => {
            const active = year === itemYear;
            return (
              <button
                key={itemYear}
                type="button"
                onClick={() => setYear(itemYear)}
                className={`rounded-sm px-3 py-1.5 text-sm font-medium tabular-nums transition ${
                  active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {itemYear}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="h-24 animate-pulse rounded-lg border border-slate-200 bg-white"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white lg:col-span-7" />
            <div className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white lg:col-span-5" />
          </div>
          <div className="h-64 animate-pulse rounded-lg border border-slate-200 bg-white" />
        </div>
      )}

      {isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>
            {error instanceof Error ? error.message : 'Не вдалося завантажити дані дашборду.'}
          </span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
          >
            Спробувати ще раз
          </button>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Дохід за рік
              </p>
              <p className="mt-2 text-xl font-semibold text-emerald-700 tabular-nums">
                {formatUah(data.annualIncomeKopiyky)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Операцій: {data.transactionsCount}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Витрати за рік
              </p>
              <p className="mt-2 text-xl font-semibold text-rose-700 tabular-nums">
                {formatUah(data.annualExpenseKopiyky)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Не зменшують ліміт ФОП</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Чистий потік
              </p>
              <p
                className={`mt-2 text-xl font-semibold tabular-nums ${
                  data.netAnnualKopiyky < 0 ? 'text-rose-700' : 'text-slate-900'
                }`}
              >
                {formatUah(data.netAnnualKopiyky)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Monobank: {data.hasMonobankToken ? 'підключено' : 'не підключено'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <FopLimitCard
                year={data.year}
                fopGroup={data.fopGroup}
                limitProgress={data.limitProgress}
              />
            </div>
            <div className="lg:col-span-5">
              <TaxReserveCard
                period={period}
                onPeriodChange={setPeriod}
                taxReserve={data.taxReserve}
              />
            </div>
          </div>

          <MonthlyCashflowChart year={data.year} items={data.monthlyBreakdown} />
        </>
      )}
    </section>
  );
}
