import { useState, type FormEvent } from 'react';

export interface ProfileSettingsData {
  fopGroup: 1 | 2 | 3;
  fullName: string | null;
  ipn: string | null;
  iban: string | null;
  hasMonobankToken: boolean;
  telegramChatId: string | null;
}

export interface ProfileSettingsPayload {
  fopGroup?: 1 | 2 | 3;
  fullName?: string | null;
  ipn?: string | null;
  iban?: string | null;
  monobankToken?: string | null;
  telegramChatId?: string | null;
}

interface ProfileSettingsFormProps {
  initialData: ProfileSettingsData;
  isSaving?: boolean;
  onSave: (payload: ProfileSettingsPayload) => Promise<void>;
}

const FOP_GROUP_OPTIONS: Array<{ value: 1 | 2 | 3; label: string; hint: string }> = [
  { value: 1, label: '1 группа', hint: 'До 167 МЗП / год' },
  { value: 2, label: '2 группа', hint: 'До 834 МЗП / год' },
  { value: 3, label: '3 группа', hint: 'До 1167 МЗП / год' },
];

export function ProfileSettingsForm({
  initialData,
  isSaving = false,
  onSave,
}: ProfileSettingsFormProps) {
  const [fopGroup, setFopGroup] = useState<1 | 2 | 3>(initialData.fopGroup);
  const [fullName, setFullName] = useState(initialData.fullName ?? '');
  const [ipn, setIpn] = useState(initialData.ipn ?? '');
  const [iban, setIban] = useState(initialData.iban ?? '');
  const [monobankToken, setMonobankToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState(initialData.telegramChatId ?? '');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    const payload: ProfileSettingsPayload = {
      fopGroup,
      fullName: fullName.trim() || null,
      ipn: ipn.trim() || null,
      iban: iban.trim() || null,
      telegramChatId: telegramChatId.trim() || null,
    };

    if (monobankToken.trim().length > 0) {
      payload.monobankToken = monobankToken.trim();
    }

    try {
      await onSave(payload);
      setMonobankToken('');
      setStatusMessage('Настройки профиля сохранены.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Не удалось сохранить профиль.');
    }
  }

  async function handleDisconnectToken() {
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      await onSave({ monobankToken: null });
      setMonobankToken('');
      setStatusMessage('Токен Monobank отключён.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Не удалось отключить токен.');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Настройки профиля ФОП</h2>
        <p className="mt-1 text-sm text-slate-500">
          Укажите группу налогообложения и параметры интеграций. Токен Monobank хранится в
          зашифрованном виде и никогда не возвращается с сервера.
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Группа ФОП</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {FOP_GROUP_OPTIONS.map((option) => {
            const selected = fopGroup === option.value;
            return (
              <label
                key={option.value}
                className={`cursor-pointer rounded-lg border p-3 transition ${
                  selected
                    ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="fopGroup"
                  value={option.value}
                  checked={selected}
                  onChange={() => setFopGroup(option.value)}
                  className="sr-only"
                />
                <div className="text-sm font-medium text-slate-900">{option.label}</div>
                <div className="text-xs text-slate-500">{option.hint}</div>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">ФИО / Название ФОП</span>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="ФОП Іваненко Іван Іванович"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">РНОКПП (ИНН)</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={ipn}
            onChange={(e) => setIpn(e.target.value.replace(/\D/g, ''))}
            placeholder="1234567890"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-medium text-slate-700">IBAN</span>
        <input
          type="text"
          value={iban}
          onChange={(e) => setIban(e.target.value)}
          placeholder="UA213223130000026007233566001"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </label>

      <div className="space-y-4 border-t border-slate-100 pt-4">
        <label className="block space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Monobank X-Token</span>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  initialData.hasMonobankToken
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {initialData.hasMonobankToken ? 'Подключён' : 'Не подключён'}
              </span>
              {initialData.hasMonobankToken && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleDisconnectToken}
                  className="text-xs font-medium text-rose-600 transition hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Отключить токен
                </button>
              )}
            </div>
          </div>
          <input
            type="password"
            value={monobankToken}
            onChange={(e) => setMonobankToken(e.target.value)}
            placeholder={
              initialData.hasMonobankToken
                ? 'Введите новый токен, чтобы заменить текущий'
                : 'Вставьте личный X-Token из api.monobank.ua'
            }
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">Telegram Chat ID</span>
          <input
            type="text"
            value={telegramChatId}
            onChange={(e) => setTelegramChatId(e.target.value)}
            placeholder="Опционально — для уведомлений об оплатах"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </label>
      </div>

      {statusMessage && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{errorMessage}</p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Сохранение…' : 'Сохранить изменения'}
        </button>
      </div>
    </form>
  );
}
