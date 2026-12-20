import type { CurrencyCode, TransactionSource } from '../../../shared/index.js';
import type { TransactionsFilter } from '../api/transactions.api.js';

interface TransactionsFilterBarProps {
  filters: TransactionsFilter;
  onChange: (next: TransactionsFilter) => void;
  onReset: () => void;
}

export function TransactionsFilterBar({
  filters,
  onChange,
  onReset,
}: TransactionsFilterBarProps) {
  const hasFilters = Boolean(
    filters.search || filters.currency || filters.source || filters.from || filters.to,
  );

  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
      <input
        type="search"
        value={filters.search ?? ''}
        onChange={(e) =>
          onChange({ ...filters, search: e.target.value.trim() ? e.target.value : undefined })
        }
        placeholder="Пошук за описом..."
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none lg:col-span-2"
      />

      <select
        value={filters.currency ?? ''}
        onChange={(e) =>
          onChange({
            ...filters,
            currency: (e.target.value || undefined) as CurrencyCode | undefined,
          })
        }
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
      >
        <option value="">Усі валюти</option>
        <option value="UAH">UAH (₴)</option>
        <option value="USD">USD ($)</option>
        <option value="EUR">EUR (€)</option>
      </select>

      <select
        value={filters.source ?? ''}
        onChange={(e) =>
          onChange({
            ...filters,
            source: (e.target.value || undefined) as TransactionSource | undefined,
          })
        }
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
      >
        <option value="">Усі джерела</option>
        <option value="monobank">Monobank</option>
        <option value="scanner">Сканер</option>
        <option value="manual">Вручну</option>
      </select>

      <input
        type="date"
        value={filters.from ? filters.from.slice(0, 10) : ''}
        onChange={(e) =>
          onChange({
            ...filters,
            from: e.target.value ? new Date(`${e.target.value}T00:00:00.000Z`).toISOString() : undefined,
          })
        }
        aria-label="Дата від"
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
      />

      <div className="flex gap-2">
        <input
          type="date"
          value={filters.to ? filters.to.slice(0, 10) : ''}
          onChange={(e) =>
            onChange({
              ...filters,
              to: e.target.value
                ? new Date(`${e.target.value}T23:59:59.999Z`).toISOString()
                : undefined,
            })
          }
          aria-label="Дата до"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Скинути
          </button>
        )}
      </div>
    </div>
  );
}
