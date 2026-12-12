'use client';

import { useState } from 'react';

/** Кнопка скачивания: забирает JSON, имя файла берёт из Content-Disposition. */
export function ExportPostsButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/posts/export');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const disposition = res.headers.get('Content-Disposition') ?? '';
      const filename = /filename="?([^";]+)"?/.exec(disposition)?.[1] ?? 'posts.json';

      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h2>Экспорт</h2>
      {error && <p className="error">Ошибка: {error}</p>}
      <button type="button" onClick={download} disabled={busy}>
        {busy ? 'Готовим файл…' : 'Скачать JSON'}
      </button>
    </div>
  );
}
