import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL } from '../../../lib/api-client.js';
import type { CurrencyCode, TransactionDto, TransactionSource } from '../../../shared/index.js';

export interface TransactionsFilter {
  from?: string;
  to?: string;
  currency?: CurrencyCode;
  source?: TransactionSource;
  search?: string;
}

export interface CreateTransactionPayload {
  source: TransactionSource;
  amountKopiyky: number;
  currency: CurrencyCode;
  description: string;
  occurredAt: string;
}

export interface UpdateTransactionPayload {
  id: string;
  amountKopiyky?: number;
  currency?: CurrencyCode;
  description?: string;
  occurredAt?: string;
}

export const transactionsKeys = {
  all: ['transactions'] as const,
  list: (filters: TransactionsFilter) => ['transactions', 'list', filters] as const,
};

const OPTIMISTIC_RATES: Record<CurrencyCode, number> = {
  UAH: 100,
  USD: 4150,
  EUR: 4480,
};

function estimateUahKopiyky(amountKopiyky: number, currency: CurrencyCode): number {
  return Math.round((amountKopiyky * OPTIMISTIC_RATES[currency]) / 100);
}

export function useTransactions(filters: TransactionsFilter) {
  return useQuery({
    queryKey: transactionsKeys.list(filters),
    queryFn: async (): Promise<TransactionDto[]> => {
      const params = new URLSearchParams();
      if (filters.from) params.set('from', filters.from);
      if (filters.to) params.set('to', filters.to);
      if (filters.currency) params.set('currency', filters.currency);
      if (filters.source) params.set('source', filters.source);
      if (filters.search) params.set('search', filters.search);

      const qs = params.toString();
      const url = `${API_BASE_URL}/api/transactions${qs ? `?${qs}` : ''}`;
      const res = await fetch(url, { credentials: 'include' });

      if (!res.ok) {
        throw new Error('Не вдалося завантажити транзакції');
      }

      const data = (await res.json()) as { items: TransactionDto[] };
      return data.items;
    },
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTransactionPayload): Promise<TransactionDto> => {
      const res = await fetch(`${API_BASE_URL}/api/transactions`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error('Не вдалося створити транзакцію');
      }
      const data = (await res.json()) as { item: TransactionDto };
      return data.item;
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: transactionsKeys.all });
      const previous = queryClient.getQueriesData<TransactionDto[]>({
        queryKey: transactionsKeys.all,
      });

      const optimisticItem: TransactionDto = {
        id: `temp-${Date.now()}`,
        userId: 'optimistic',
        externalId: null,
        source: payload.source,
        amountKopiyky: payload.amountKopiyky,
        currency: payload.currency,
        uahEquivalentKopiyky: estimateUahKopiyky(payload.amountKopiyky, payload.currency),
        description: payload.description,
        occurredAt: payload.occurredAt,
      };

      queryClient.setQueriesData<TransactionDto[]>(
        { queryKey: transactionsKeys.all },
        (old) => (old ? [optimisticItem, ...old] : [optimisticItem]),
      );

      return { previous };
    },
    onError: (_err, _payload, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...body }: UpdateTransactionPayload): Promise<TransactionDto> => {
      const res = await fetch(`${API_BASE_URL}/api/transactions/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        throw new Error('Не вдалося оновити транзакцію');
      }
      const data = (await res.json()) as { item: TransactionDto };
      return data.item;
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: transactionsKeys.all });
      const previous = queryClient.getQueriesData<TransactionDto[]>({
        queryKey: transactionsKeys.all,
      });

      queryClient.setQueriesData<TransactionDto[]>(
        { queryKey: transactionsKeys.all },
        (old) =>
          old?.map((item) => {
            if (item.id !== payload.id) return item;
            const nextAmount = payload.amountKopiyky ?? item.amountKopiyky;
            const nextCurrency = payload.currency ?? item.currency;
            return {
              ...item,
              amountKopiyky: nextAmount,
              currency: nextCurrency,
              uahEquivalentKopiyky: estimateUahKopiyky(nextAmount, nextCurrency),
              description: payload.description ?? item.description,
              occurredAt: payload.occurredAt ?? item.occurredAt,
            };
          }),
      );

      return { previous };
    },
    onError: (_err, _payload, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const res = await fetch(`${API_BASE_URL}/api/transactions/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Не вдалося видалити транзакцію');
      }
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: transactionsKeys.all });
      const previous = queryClient.getQueriesData<TransactionDto[]>({
        queryKey: transactionsKeys.all,
      });

      queryClient.setQueriesData<TransactionDto[]>(
        { queryKey: transactionsKeys.all },
        (old) => old?.filter((item) => item.id !== id),
      );

      return { previous };
    },
    onError: (_err, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
    },
  });
}
