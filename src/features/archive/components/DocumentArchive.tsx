import { useState } from 'react';
import {
  downloadTransactionsCsv,
  useArchiveDocuments,
  type ArchiveDocument,
} from '../api/archive.api.js';

const STATUS_BADGE: Record<ArchiveDocument['status'], { label: string; className: string }> = {
  pending: { label: 'У черзі', className: 'bg-slate-100 text-slate-700' },
  processing: { label: 'Обробка', className: 'bg-indigo-100 text-indigo-800' },
  completed: { label: 'Готово', className: 'bg-emerald-100 text-emerald-800' },
  failed: { label: 'Помилка', className: 'bg-rose-100 text-rose-800' },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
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

export function DocumentArchive() {
  const { data: items = [], isLoading, error } = useArchiveDocuments();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  async function handleExportCsv() {
    setExportError(null);
    setExporting(true);
    try {
      await downloadTransactionsCsv();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Помилка експорту');
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Архів документів та експорт</h1>
          <p className="text-sm text-slate-500">
            Усі завантажені чеки й інвойси та експорт звітності для податкової
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {exporting ? 'Експорт...' : 'Експорт CSV'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Друк / PDF
          </button>
        </div>
      </div>

      {(error || exportError) && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {exportError ?? (error instanceof Error ? error.message : 'Помилка завантаження архіву')}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-12 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-medium text-slate-900">Архів порожній</p>
          <p className="mt-1 text-sm text-slate-500">
            Завантажте перший чек або PDF-інвойс у розділі «Сканер».
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Файл</th>
                  <th className="px-4 py-3 font-medium">Тип</th>
                  <th className="px-4 py-3 font-medium">Розмір</th>
                  <th className="px-4 py-3 font-medium">Статус</th>
                  <th className="px-4 py-3 text-right font-medium">Завантажено</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((doc) => {
                  const badge = STATUS_BADGE[doc.status];
                  return (
                    <tr key={doc.id} className="transition hover:bg-slate-50">
                      <td className="max-w-xs truncate px-4 py-3 font-medium text-slate-900">
                        {doc.fileName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{doc.mimeType}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatFileSize(doc.sizeBytes)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {formatDate(doc.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
