import { useMemo, useState } from 'react';
import { formatUah, type TransactionDto } from '../../../shared/index.js';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useTransactions,
  useUpdateTransaction,
  type TransactionsFilter,
} from '../api/transactions.api.js';
import { TransactionModal } from './TransactionModal.js';
import { TransactionsFilterBar } from './TransactionsFilterBar.js';
import { TransactionsTable } from './TransactionsTable.js';

export function TransactionsFeed() {
  const [filters, setFilters] = useState<TransactionsFilter>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TransactionDto | null>(null);

  const { data: items = [], isLoading, error } = useTransactions(filters);
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const item of items) {
      if (item.uahEquivalentKopiyky > 0) {
        income += item.uahEquivalentKopiyky;
      } else {
        expense += Math.abs(item.uahEquivalentKopiyky);
      }
    }
    return { income, expense };
  }, [items]);

  function openCreateModal() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEditModal(item: TransactionDto) {
    setEditing(item);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Транзакції</h1>
          <p className="text-sm text-slate-500">
            Єдина стрічка банківських операцій, сканів та ручних записів
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          + Додати транзакцію
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Операцій</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{items.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Дохід (за НБУ)</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">+{formatUah(totals.income)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Витрати (за НБУ)</p>
          <p className="mt-1 text-xl font-bold text-rose-700">−{formatUah(totals.expense)}</p>
        </div>
      </div>

      <TransactionsFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters({})}
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error instanceof Error ? error.message : 'Помилка завантаження транзакцій'}
        </div>
      )}

      <TransactionsTable
        items={items}
        isLoading={isLoading}
        onEdit={openEditModal}
        onDelete={(id) => deleteMutation.mutate(id)}
      />

      {modalOpen && (
        <TransactionModal
          initial={editing}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onClose={closeModal}
          onSubmit={(values) => {
            if (editing) {
              updateMutation.mutate({ id: editing.id, ...values });
            } else {
              createMutation.mutate({ source: 'manual', ...values });
            }
            closeModal();
          }}
        />
      )}
    </section>
  );
}
