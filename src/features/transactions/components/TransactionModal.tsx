import { useState, type FormEvent } from 'react';
import {
  kopiykyToUah,
  uahToKopiyky,
  type CurrencyCode,
  type TransactionDto,
} from '../../../shared/index.js';

interface TransactionModalProps {
  initial?: TransactionDto | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    amountKopiyky: number;
    currency: CurrencyCode;
    description: string;
    occurredAt: string;
  }) => void;
}

function toLocalDateInputValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function TransactionModal({
  initial,
  isSubmitting,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const isEdit = Boolean(initial);
  const [kind, setKind] = useState<'income' | 'expense'>(
    initial && initial.amountKopiyky < 0 ? 'expense' : 'income',
  );
  const [amountInput, setAmountInput] = useState<string>(
    initial ? Math.abs(kopiykyToUah(initial.amountKopiyky)).toFixed(2) : '',
  );
  const [currency, setCurrency] = useState<CurrencyCode>(initial?.currency ?? 'UAH');
  const [description, setDescription] = useState<string>(initial?.description ?? '');
  const [occurredAtInput, setOccurredAtInput] = useState<string>(
    toLocalDateInputValue(initial?.occurredAt),
  );
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = Number(amountInput.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Введіть коректну суму більше 0');
      return;
    }

    const absKopiyky = uahToKopiyky(parsed);
    if (absKopiyky <= 0) {
      setError('Сума занадто мала');
      return;
    }

    const signedKopiyky = kind === 'expense' ? -absKopiyky : absKopiyky;
    const occurredAt = new Date(occurredAtInput).toISOString();

    onSubmit({
      amountKopiyky: signedKopiyky,
      currency,
      description: description.trim(),
      occurredAt,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Редагувати транзакцію' : 'Нова транзакція'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setKind('income')}
              className={`rounded-md py-1.5 text-sm font-medium transition ${
                kind === 'income'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Дохід (+)
            </button>
            <button
              type="button"
              onClick={() => setKind('expense')}
              className={`rounded-md py-1.5 text-sm font-medium transition ${
                kind === 'expense'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Витрата (−)
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">Сума</label>
              <input
                type="text"
                inputMode="decimal"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="1500.00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Валюта</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="UAH">UAH</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Опис</label>
            <input
              type="text"
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Оплата за інвойсом #42"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Дата та час</label>
            <input
              type="datetime-local"
              required
              value={occurredAtInput}
              onChange={(e) => setOccurredAtInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Збереження...' : isEdit ? 'Зберегти' : 'Додати'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
