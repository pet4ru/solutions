'use client';

import { useEffect, useRef, useState } from 'react';
import type { Message } from '@/lib/types';

type StreamEvent =
  | { type: 'ready' }
  | { type: 'presence'; online: number }
  | ({ type: 'message' } & Message);

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [online, setOnline] = useState<number | null>(null);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const source = new EventSource('/api/chat/stream');
    source.onopen = () => setStatus('online');
    source.onerror = () => setStatus('offline');
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as StreamEvent;
      if (data.type === 'presence') {
        setOnline(data.online);
      } else if (data.type === 'message') {
        setMessages((prev) => [...prev, data]);
      }
    };
    return () => source.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
      <p className="muted">онлайн: {online ?? '—'}</p>
      {error && <p className="error">Ошибка: {error}</p>}

      <div className="chat">
        {messages.length === 0 && <p className="muted">Сообщений пока нет.</p>}
        {messages.map((message) => (
          <div key={message.id} className="chat-message">
            <strong>{message.author}</strong>{' '}
            <span className="muted">{new Date(message.created_at).toLocaleTimeString('ru-RU')}</span>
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
