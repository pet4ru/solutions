import { NextResponse } from 'next/server';
import { incrementViews } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const views = await incrementViews(params.id);
  if (views === null) {
    return NextResponse.json({ error: 'post not found' }, { status: 404 });
  }
  return NextResponse.json({ views });
}
