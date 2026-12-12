import { NextResponse } from 'next/server';
import { parsePost } from '@/lib/post-input';
import { createPost, listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // ?drafts=1 — служебный режим для проверки черновиков; публичный список — без параметра.
  const includeDrafts = new URL(request.url).searchParams.get('drafts') === '1';
  return NextResponse.json(await listPosts(includeDrafts));
}

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  const parsed = parsePost(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const post = await createPost(parsed.value);
  return NextResponse.json(post, { status: 201 });
}
