'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Post } from '@/lib/types';

/** Форма редактирования: PUT /api/posts/:id, затем переход на страницу поста. */
export function PostEditor({ post }: { post: Post }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: post.title,
    body: post.body,
    author: post.author,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      router.push(`/posts/${post.id}`);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {error && <p className="error">Ошибка: {error}</p>}
      <input
        placeholder="Заголовок"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <textarea
        placeholder="Текст"
        rows={6}
        value={form.body}
        onChange={(e) => setForm({ ...form, body: e.target.value })}
      />
      <input
        placeholder="Автор"
        value={form.author}
        onChange={(e) => setForm({ ...form, author: e.target.value })}
      />
      <div className="actions">
        <button type="submit" disabled={busy}>
          {busy ? 'Сохранение…' : 'Сохранить'}
        </button>
        <Link href={`/posts/${post.id}`}>Отмена</Link>
      </div>
    </form>
  );
}
