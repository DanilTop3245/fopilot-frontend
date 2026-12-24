import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL } from '../../../lib/api-client.js';
import type {
  ProfileSettingsData,
  ProfileSettingsPayload,
} from '../components/ProfileSettingsForm.js';

export const profileKeys = {
  all: ['profile'] as const,
  detail: () => ['profile', 'detail'] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: async (): Promise<ProfileSettingsData> => {
      const res = await fetch(`${API_BASE_URL}/api/profile`, {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Не удалось загрузить профиль ФОП');
      }

      const data = (await res.json()) as ProfileSettingsData | { error: unknown };
      if ('error' in data) {
        throw new Error(
          typeof data.error === 'string' ? data.error : 'Не удалось загрузить профиль ФОП',
        );
      }

      return data;
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ProfileSettingsPayload): Promise<ProfileSettingsData> => {
      const res = await fetch(`${API_BASE_URL}/api/profile`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody: unknown = await res.json().catch(() => null);
        const message =
          errBody &&
          typeof errBody === 'object' &&
          'error' in errBody &&
          typeof errBody.error === 'string'
            ? errBody.error
            : 'Не удалось сохранить профиль';
        throw new Error(message);
      }

      const data = (await res.json()) as ProfileSettingsData | { error: unknown };
      if ('error' in data) {
        throw new Error(
          typeof data.error === 'string' ? data.error : 'Не удалось сохранить профиль',
        );
      }

      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(profileKeys.detail(), updated);
    },
  });
}
