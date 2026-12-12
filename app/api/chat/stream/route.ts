import { subscribe } from '@/lib/hub';
import { enterPresence, watchPresence } from '@/lib/presence';
import { formatSse, SSE_HEADERS } from '@/lib/sse';
import type { Message } from '@/lib/types';

export const dynamic = 'force-dynamic';

// Server-Sent Events: односторонний поток сервер → клиент.
// События: ready, presence (счётчик онлайн), message. Первым всегда ready —
// это контракт приёмочного smoke-теста.
export async function GET() {
  const encoder = new TextEncoder();
  let closed = false;
  let unsubscribe: () => void = () => undefined;
  let unwatch: () => void = () => undefined;
  let leave: () => void = () => undefined;
  let heartbeat: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = (payload: unknown) => {
        if (closed) return;
        controller.enqueue(encoder.encode(formatSse(payload)));
      };

      send({ type: 'ready' });

      unwatch = watchPresence((online) => send({ type: 'presence', online }));
      leave = enterPresence();
      unsubscribe = subscribe((message: Message) => send({ type: 'message', ...message }));

      heartbeat = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          // поток закрыт
        }
      }, 15_000);
    },
    cancel() {
      closed = true;
      unsubscribe();
      unwatch();
      leave();
      if (heartbeat) clearInterval(heartbeat);
    },
  });

  return new Response(stream, { headers: SSE_HEADERS });
}
