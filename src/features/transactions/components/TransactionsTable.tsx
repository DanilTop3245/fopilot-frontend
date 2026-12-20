import {
  formatUah,
  kopiykyToUah,
  type CurrencyCode,
  type TransactionDto,
  type TransactionSource,
} from '../../../shared/index.js';

interface TransactionsTableProps {
  items: TransactionDto[];
  isLoading: boolean;
  onEdit: (item: TransactionDto) => void;
  onDelete: (id: string) => void;
}

const SOURCE_LABELS: Record<TransactionSource, { label: string; className: string }> = {
  monobank: { label: 'Monobank', className: 'bg-slate-900 text-white' },
  scanner: { label: 'Сканер', className: 'bg-indigo-100 text-indigo-800' },
  manual: { label: 'Вручну', className: 'bg-amber-100 text-amber-800' },
};

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  UAH: '₴',
  USD: '$',
  EUR: '€',
};

function formatOriginalAmount(amountKopiyky: number, currency: CurrencyCode): string {
  const sign = amountKopiyky > 0 ? '+' : '';
  return `${sign}${kopiykyToUah(amountKopiyky).toFixed(2)} ${CURRENCY_SYMBOLS[currency]}`;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function TransactionsTable({
  items,
  isLoading,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-base font-medium text-slate-900">Транзакцій поки немає</p>
        <p className="mt-1 text-sm text-slate-500">
          Змініть фільтри або додайте першу операцію вручну.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Дата</th>
              <th className="px-4 py-3 font-medium">Опис</th>
              <th className="px-4 py-3 font-medium">Джерело</th>
              <th className="px-4 py-3 text-right font-medium">Сума</th>
              <th className="px-4 py-3 text-right font-medium">Еквівалент НБУ</th>
              <th className="px-4 py-3 text-right font-medium">Дії</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const sourceMeta = SOURCE_LABELS[item.source];
              const isIncome = item.amountKopiyky > 0;
              const isOptimistic = item.id.startsWith('temp-');

              return (
                <tr
                  key={item.id}
                  className={`transition hover:bg-slate-50 ${isOptimistic ? 'opacity-60' : ''}`}
                >
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {formatDate(item.occurredAt)}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 font-medium text-slate-900">
                    {item.description || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${sourceMeta.className}`}
                    >
                      {sourceMeta.label}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                      isIncome ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatOriginalAmount(item.amountKopiyky, item.currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                    {item.uahEquivalentKopiyky > 0 ? '+' : ''}
                    {formatUah(item.uahEquivalentKopiyky)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        disabled={isOptimistic}
                        onClick={() => onEdit(item)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
                      >
                        Редагувати
                      </button>
                      <button
                        type="button"
                        disabled={isOptimistic}
                        onClick={() => onDelete(item.id)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                      >
                        Видалити
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
