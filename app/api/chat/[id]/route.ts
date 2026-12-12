import { NextResponse } from 'next/server';
import { publishEvent } from '@/lib/hub';
import { parseMessageDelete } from '@/lib/message-input';
import { softDeleteMessage } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const raw = await request.json().catch(() => null);
  const parsed = parseMessageDelete(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const result = await softDeleteMessage(params.id, parsed.value.author);
  if (result === 'not_found') {
    return NextResponse.json({ error: 'message not found' }, { status: 404 });
  }
  if (result === 'forbidden') {
    return NextResponse.json({ error: 'cannot delete another author message' }, { status: 403 });
  }

  publishEvent({ type: 'deleted', id: params.id });
  return new NextResponse(null, { status: 204 });
}
