import { useProfile, useUpdateProfile } from '../api/profile.api.js';
import { ProfileSettingsForm } from './ProfileSettingsForm.js';

export function ProfileSettingsSection() {
  const { data, isPending, isError, error, refetch } = useProfile();
  const updateProfile = useUpdateProfile();

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
        Загрузка настроек профиля…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-2xl space-y-3 rounded-xl border border-rose-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-rose-700">
          {error instanceof Error ? error.message : 'Не удалось загрузить профиль ФОП.'}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Повторить
        </button>
      </div>
    );
  }

  return (
    <ProfileSettingsForm
      initialData={data}
      isSaving={updateProfile.isPending}
      onSave={async (payload) => {
        await updateProfile.mutateAsync(payload);
      }}
    />
  );
}
