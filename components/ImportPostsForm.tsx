'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

interface ImportIssue {
  index: number;
  error: string;
}

interface ImportResponse {
  imported?: number;
  error?: string;
  details?: ImportIssue[];
}

export function ImportPostsForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (!file) {
      setError('выберите JSON-файл');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/posts/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: await file.text(),
      });
      const data = (await res.json().catch(() => ({}))) as ImportResponse;

      if (!res.ok) {
        const details = (data.details ?? [])
          .slice(0, 3)
          .map((issue) => `#${issue.index}: ${issue.error}`)
          .join('; ');
        throw new Error([data.error ?? `HTTP ${res.status}`, details].filter(Boolean).join(' — '));
      }

      setMessage(`Импортировано постов: ${data.imported ?? 0}`);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Импорт JSON</h2>
      {message && <p className="muted">{message}</p>}
      {error && <p className="error">Ошибка: {error}</p>}
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <button type="submit" disabled={busy || !file}>
        {busy ? 'Импорт…' : 'Импортировать'}
      </button>
    </form>
  );
}
