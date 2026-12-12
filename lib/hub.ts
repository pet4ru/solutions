import type { ChatEvent, Message } from './types';

type Listener = (event: ChatEvent) => void;

// В одном инстансе достаточно Set; при нескольких инстансах нужен Redis/pub-sub
const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishEvent(event: ChatEvent): void {
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // слушатель мог отключиться — не роняем остальных
    }
  }
}

/** Новое сообщение — тот же кадр SSE, что и раньше: { type: 'message', ...message }. */
export function publishMessage(message: Message): void {
  publishEvent({ ...message, type: 'message' });
}

export function subscribersCount(): number {
  return listeners.size;
}
