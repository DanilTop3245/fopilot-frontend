import { useQuery } from '@tanstack/react-query';
import { API_BASE_URL } from '../../../lib/api-client.js';

export interface ArchiveDocument {
  id: string;
  userId: string;
  transactionId: string | null;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export function useArchiveDocuments() {
  return useQuery({
    queryKey: ['archive', 'documents'],
    queryFn: async (): Promise<ArchiveDocument[]> => {
      const res = await fetch(`${API_BASE_URL}/api/archive/documents`, {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Не вдалося завантажити архів документів');
      }
      const data = (await res.json()) as { items: ArchiveDocument[] };
      return data.items;
    },
  });
}

export async function downloadTransactionsCsv(params?: {
  from?: string;
  to?: string;
}): Promise<void> {
  const qs = new URLSearchParams();
  if (params?.from) qs.set('from', params.from);
  if (params?.to) qs.set('to', params.to);
  const query = qs.toString();

  const res = await fetch(`${API_BASE_URL}/api/archive/export/csv${query ? `?${query}` : ''}`, {
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Не вдалося експортувати CSV');
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'fopilot-transactions.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
