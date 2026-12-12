'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChatEvent, Message } from '@/lib/types';

type TypingEntry = { author: string; until: number };

/** Через 3 секунды без новых событий «печатает…» гаснет. */
const TYPING_TTL_MS = 3_000;
/** Не чаще одного события на ввод — чтобы не забивать SSE. */
const TYPING_THROTTLE_MS = 2_000;

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [typing, setTyping] = useState<Record<string, TypingEntry>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const clientId = useRef('');
  const lastTypingSent = useRef(0);

  // Идентификатор вкладки: по нему отличаем своё «печатает…» от чужого.
  useEffect(() => {
    clientId.current =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `client-${Math.random().toString(36).slice(2)}`;
  }, []);

  useEffect(() => {
    const source = new EventSource('/api/chat/stream');
    source.onopen = () => setStatus('online');
    source.onerror = () => setStatus('offline');
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as ChatEvent | { type: 'ready' };
      if (data.type === 'message') {
        setMessages((prev) => [...prev, data]);
      } else if (data.type === 'typing' && data.client_id !== clientId.current) {
        setTyping((prev) => ({
          ...prev,
          [data.client_id]: { author: data.author, until: Date.now() + TYPING_TTL_MS },
        }));
      }
    };
    return () => source.close();
  }, []);

  // Раз в секунду убираем просроченные записи.
  useEffect(() => {
    const timer = setInterval(() => {
      setTyping((prev) => {
        const now = Date.now();
        const alive = Object.entries(prev).filter(([, entry]) => entry.until > now);
        return alive.length === Object.keys(prev).length ? prev : Object.fromEntries(alive);
      });
    }, 1_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleTextChange(value: string): void {
    setText(value);
    if (!value.trim()) return;
    const now = Date.now();
    if (now - lastTypingSent.current < TYPING_THROTTLE_MS) return;
    lastTypingSent.current = now;
    void fetch('/api/chat/typing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: author.trim() || 'Аноним', client_id: clientId.current }),
    }).catch(() => undefined);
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

  const typingAuthors = Array.from(new Set(Object.values(typing).map((entry) => entry.author)));
  const typingLabel =
    typingAuthors.length === 0
      ? ''
      : typingAuthors.length === 1
        ? `${typingAuthors[0]} печатает…`
        : typingAuthors.length === 2
          ? `${typingAuthors[0]} и ${typingAuthors[1]} печатают…`
          : 'Несколько человек печатают…';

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
            <strong>{message.author}</strong>{' '}
            <span className="muted">{new Date(message.created_at).toLocaleTimeString('ru-RU')}</span>
            <p>{message.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <p className="muted" aria-live="polite" style={{ minHeight: '1.5em' }}>
        {typingLabel}
      </p>

      <form className="chat-form" onSubmit={send}>
        <input placeholder="Ваше имя" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <input
          placeholder="Сообщение"
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
        />
        <button type="submit" disabled={status === 'offline'}>
          Отправить
        </button>
      </form>
    </>
  );
}
