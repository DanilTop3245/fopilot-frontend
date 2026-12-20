import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../../lib/api-client.js';

export type ScanJobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ScanJobStreamEvent {
  jobId: string;
  status: ScanJobStatus;
  transactionId: string | null;
  errorMessage: string | null;
}

export interface UploadScanResponse {
  jobId: string;
  document: {
    id: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    status: ScanJobStatus;
  };
}

export function useUploadScanDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File): Promise<UploadScanResponse> => {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE_URL}/api/scanner/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const payload = (await res.json()) as UploadScanResponse & { error?: string };
      if (!res.ok) {
        throw new Error(payload.error ?? 'Не вдалося завантажити файл');
      }

      return payload;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['archive'] });
    },
  });
}

export function useScanJobStream(jobId: string | null) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<ScanJobStreamEvent | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) {
      setState(null);
      setStreamError(null);
      return;
    }

    setState({ jobId, status: 'pending', transactionId: null, errorMessage: null });
    setStreamError(null);

    const source = new EventSource(`${API_BASE_URL}/api/scanner/jobs/${jobId}/stream`, {
      withCredentials: true,
    });

    const handleStatus = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as ScanJobStreamEvent;
        setState(parsed);

        if (parsed.status === 'completed' || parsed.status === 'failed') {
          source.close();
          void queryClient.invalidateQueries({ queryKey: ['transactions'] });
          void queryClient.invalidateQueries({ queryKey: ['archive'] });
        }
      } catch {
        setStreamError('Некоректна відповідь SSE від сервера');
        source.close();
      }
    };

    source.addEventListener('status', handleStatus as EventListener);
    source.onerror = () => {
      setStreamError('Зʼєднання SSE перервано');
      source.close();
    };

    return () => {
      source.removeEventListener('status', handleStatus as EventListener);
      source.close();
    };
  }, [jobId, queryClient]);

  return { state, streamError };
}
