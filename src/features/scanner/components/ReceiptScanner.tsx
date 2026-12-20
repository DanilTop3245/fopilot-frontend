import { useRef, useState, type ChangeEvent } from 'react';
import { useScanJobStream, useUploadScanDocument, type ScanJobStatus } from '../api/scanner.api.js';

const STEPS: { key: ScanJobStatus; label: string }[] = [
  { key: 'pending', label: 'У черзі' },
  { key: 'processing', label: 'Розпізнавання AI' },
  { key: 'completed', label: 'Збережено в транзакції' },
];

function getStepIndex(status: ScanJobStatus): number {
  if (status === 'pending') return 0;
  if (status === 'processing') return 1;
  return 2;
}

export function ReceiptScanner() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const uploadMutation = useUploadScanDocument();
  const { state: jobState, streamError } = useScanJobStream(activeJobId);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadedName(file.name);
    uploadMutation.mutate(file, {
      onSuccess: (data) => {
        setActiveJobId(data.jobId);
      },
    });
  }

  const activeStep = jobState ? getStepIndex(jobState.status) : -1;

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Сканер чеків та інвойсів</h1>
        <p className="text-sm text-slate-500">
          Завантажте фото паперового чека або PDF-інвойс — система розпізнає суму та додасть
          транзакцію автоматично
        </p>
      </div>

      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center sm:p-10">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        <p className="text-base font-semibold text-slate-900">
          Оберіть файл або сфотографуйте чек
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Підтримуються JPEG, PNG, WebP та PDF до 10 МБ
        </p>

        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            disabled={uploadMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {uploadMutation.isPending ? 'Завантаження...' : 'Обрати файл (Фото / PDF)'}
          </button>

          <button
            type="button"
            disabled={uploadMutation.isPending}
            onClick={() => cameraInputRef.current?.click()}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            Зняти на камеру
          </button>
        </div>
      </div>

      {uploadMutation.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {uploadMutation.error instanceof Error
            ? uploadMutation.error.message
            : 'Помилка завантаження файлу'}
        </div>
      )}

      {jobState && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs uppercase text-slate-500">Статус обробки (Live SSE)</p>
              <p className="text-sm font-semibold text-slate-900">
                {uploadedName ?? jobState.jobId}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                jobState.status === 'completed'
                  ? 'bg-emerald-100 text-emerald-800'
                  : jobState.status === 'failed'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-indigo-100 text-indigo-800'
              }`}
            >
              {jobState.status === 'completed'
                ? 'Готово'
                : jobState.status === 'failed'
                  ? 'Помилка'
                  : jobState.status === 'processing'
                    ? 'Обробка...'
                    : 'У черзі'}
            </span>
          </div>

          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {STEPS.map((step, idx) => {
              const reached = jobState.status !== 'failed' && activeStep >= idx;
              return (
                <li
                  key={step.key}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                    reached
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  {idx + 1}. {step.label}
                </li>
              );
            })}
          </ol>

          {jobState.status === 'completed' && (
            <p className="text-sm text-emerald-700">
              Документ успішно розпізнано та додано до стрічки транзакцій і архіву!
            </p>
          )}

          {(jobState.errorMessage || streamError) && (
            <p className="text-sm text-rose-600">{jobState.errorMessage ?? streamError}</p>
          )}
        </div>
      )}
    </section>
  );
}
