'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Post } from '@/lib/types';

const empty = { title: '', body: '', author: '', is_draft: false };

export function PostForm() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [created, setCreated] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      const post = (await res.json()) as Post;
      setForm(empty);
      setCreated(post);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Новый пост</h2>
      {error && <p className="error">Ошибка: {error}</p>}
      {created && (
        <p className="muted">
          {created.is_draft ? 'Черновик сохранён' : 'Пост создан'}:{' '}
          <Link href={`/posts/${created.id}`}>открыть</Link>
        </p>
      )}
      <input
        placeholder="Заголовок"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <textarea
        placeholder="Текст"
        rows={3}
        value={form.body}
        onChange={(e) => setForm({ ...form, body: e.target.value })}
      />
      <input
        placeholder="Автор"
        value={form.author}
        onChange={(e) => setForm({ ...form, author: e.target.value })}
      />
      <p className="muted">
        <label>
          <input
            type="checkbox"
            checked={form.is_draft}
            onChange={(e) => setForm({ ...form, is_draft: e.target.checked })}
          />{' '}
          черновик
        </label>
      </p>
      <button type="submit" disabled={busy}>
        {busy ? 'Отправка…' : 'Опубликовать'}
      </button>
    </form>
  );
}
