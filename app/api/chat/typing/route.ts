import { NextResponse } from 'next/server';
import { publishEvent } from '@/lib/hub';
import { parseTyping } from '@/lib/typing-input';

export const dynamic = 'force-dynamic';

// «Печатает…» — эфемерное событие: в БД не пишем, только рассылаем подписчикам SSE.
export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  const parsed = parseTyping(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  publishEvent({ type: 'typing', ...parsed.value });
  return new NextResponse(null, { status: 204 });
}
