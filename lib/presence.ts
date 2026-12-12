export type PresenceListener = (online: number) => void;

interface PresenceState {
  online: number;
  listeners: Set<PresenceListener>;
}

// Состояние живёт в globalThis: в dev-режиме модуль перезагружается HMR,
// а открытые SSE-соединения должны видеть один и тот же счётчик.
const globalForPresence = globalThis as typeof globalThis & {
  __presenceState?: PresenceState;
};

const state: PresenceState = (globalForPresence.__presenceState ??= {
  online: 0,
  listeners: new Set(),
});

function notify(): void {
  for (const listener of [...state.listeners]) {
    try {
      listener(state.online);
    } catch {
      // слушатель мог отключиться — не роняем остальных
    }
  }
}

export function presenceCount(): number {
  return state.online;
}

/** Подписка на изменения счётчика. Возвращает функцию отписки. */
export function watchPresence(listener: PresenceListener): () => void {
  state.listeners.add(listener);
  return () => {
    state.listeners.delete(listener);
  };
}

/**
 * Регистрирует новое подключение и возвращает идемпотентную функцию выхода:
 * повторный вызов не уменьшит счётчик дважды (важно при двойном cancel).
 */
export function enterPresence(): () => void {
  state.online += 1;
  notify();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    state.online = Math.max(0, state.online - 1);
    notify();
  };
}

/** Только для тестов: сбрасывает глобальное состояние между кейсами. */
export function resetPresence(): void {
  state.online = 0;
  state.listeners.clear();
}
