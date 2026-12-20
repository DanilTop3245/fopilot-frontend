export function ScannerPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold text-slate-900">AI Сканер чеків та інвойсів</h1>
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-base font-medium text-slate-900">
          Завантаження фото чеків та PDF-інвойсів (Phase 2)
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Тут зʼявиться завантаження файлів, розпізнавання Vision LLM та live-статус через SSE.
        </p>
      </div>
    </section>
  );
}
