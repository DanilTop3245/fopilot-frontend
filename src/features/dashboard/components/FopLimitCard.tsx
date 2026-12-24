import { formatUah } from '../../../shared/index.js';
import type { DashboardSummaryDto } from '../api/dashboard.api.js';

interface FopLimitCardProps {
  year: number;
  fopGroup: DashboardSummaryDto['fopGroup'];
  limitProgress: DashboardSummaryDto['limitProgress'];
}

function getAlertStyle(alertLevel: DashboardSummaryDto['limitProgress']['alertLevel']) {
  if (alertLevel === 100) {
    return {
      label: 'Ліміт перевищено',
      badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
      barClass: 'bg-rose-600',
    };
  }
  if (alertLevel === 95) {
    return {
      label: '95% ліміту',
      badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
      barClass: 'bg-rose-500',
    };
  }
  if (alertLevel === 90) {
    return {
      label: '90% ліміту',
      badgeClass: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
      barClass: 'bg-orange-500',
    };
  }
  if (alertLevel === 80) {
    return {
      label: '80% ліміту',
      badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Норма',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    barClass: 'bg-emerald-600',
  };
}

export function FopLimitCard({ year, fopGroup, limitProgress }: FopLimitCardProps) {
  const { usedKopiyky, limitKopiyky, remainingKopiyky, usagePercent, alertLevel } = limitProgress;
  const style = getAlertStyle(alertLevel);
  const clampedWidth = Math.min(100, Math.max(0, usagePercent));
  const isExceeded = remainingKopiyky < 0;

  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Річний ліміт доходу · {year}
            </p>
            <h2 className="mt-1 text-base font-semibold text-slate-900">
              ФОП {fopGroup} групи
            </h2>
          </div>

          <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${style.badgeClass}`}>
            {style.label}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatUah(usedKopiyky)}
          </p>
          <p className="text-sm text-slate-500 tabular-nums">
            з {formatUah(limitKopiyky)}
          </p>
        </div>

        <div className="space-y-2">
          <div className="relative h-3 w-full overflow-hidden rounded-sm bg-slate-100">
            <div
              className={`h-full transition-all duration-300 ${style.barClass}`}
              style={{ width: `${clampedWidth}%` }}
            />
            <span
              className="pointer-events-none absolute top-0 h-full w-px bg-slate-400/70"
              style={{ left: '80%' }}
              title="Поріг попередження 80%"
            />
            <span
              className="pointer-events-none absolute top-0 h-full w-px bg-slate-600/70"
              style={{ left: '95%' }}
              title="Критичний поріг 95%"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>Використано {usagePercent.toFixed(1)}%</span>
            <span>Пороги: 80% / 95%</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm">
        <span className="text-slate-600">
          {isExceeded ? 'Перевищення ліміту' : 'Залишок до ліміту'}
        </span>
        <span
          className={`font-semibold tabular-nums ${
            isExceeded ? 'text-rose-600' : 'text-slate-900'
          }`}
        >
          {isExceeded ? formatUah(Math.abs(remainingKopiyky)) : formatUah(remainingKopiyky)}
        </span>
      </div>
    </article>
  );
}
