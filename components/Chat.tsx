'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChatEvent, Message } from '@/lib/types';

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const source = new EventSource('/api/chat/stream');
    source.onopen = () => setStatus('online');
    source.onerror = () => setStatus('offline');
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as ChatEvent | { type: 'ready' };
      if (data.type === 'message') {
        setMessages((prev) => [...prev, data]);
      } else if (data.type === 'deleted') {
        setMessages((prev) => prev.filter((message) => message.id !== data.id));
      }
    };
    return () => source.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const me = author.trim();

  function canDelete(message: Message): boolean {
    return me.length > 0 && message.author === me;
  }

  async function remove(message: Message): Promise<void> {
    setError(null);
    setDeleting(message.id);
    try {
      const res = await fetch(`/api/chat/${message.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: message.author }),
      });
      if (res.status === 204) {
        // SSE тоже пришлёт deleted — фильтр идемпотентен.
        setMessages((prev) => prev.filter((item) => item.id !== message.id));
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? `HTTP ${res.status}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeleting(null);
    }
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const payload = { author: author.trim() || 'Аноним', text: text.trim() };
    if (!payload.text) return;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? `HTTP ${res.status}`);
      return;
    }
    setText('');
  }

  return (
    <>
      <p className="muted">
        {status === 'online' ? 'онлайн' : status === 'connecting' ? 'подключение…' : 'нет соединения'}
      </p>
      {error && <p className="error">Ошибка: {error}</p>}

      <div className="chat">
        {messages.length === 0 && <p className="muted">Сообщений пока нет.</p>}
        {messages.map((message) => (
          <div key={message.id} className="chat-message">
            <div className="chat-message-head">
              <strong>{message.author}</strong>
              <span className="muted">
                {new Date(message.created_at).toLocaleTimeString('ru-RU')}
              </span>
              {canDelete(message) && (
                <button
                  type="button"
                  className="link-button"
                  onClick={() => remove(message)}
                  disabled={deleting === message.id}
                >
                  {deleting === message.id ? 'удаляем…' : 'удалить'}
                </button>
              )}
            </div>
            <p>{message.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="chat-form" onSubmit={send}>
        <input placeholder="Ваше имя" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <input placeholder="Сообщение" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" disabled={status === 'offline'}>
          Отправить
        </button>
      </form>
    </>
  );
}
