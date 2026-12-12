import { NextResponse } from 'next/server';
import { presenceCount } from '@/lib/presence';

export const dynamic = 'force-dynamic';

// GET /api/presence — текущий счётчик открытых SSE-подключений (для проверки).
export async function GET() {
  return NextResponse.json({ online: presenceCount() });
}
