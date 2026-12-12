import { NextResponse } from 'next/server';
import { parsePost } from '@/lib/post-input';
import { PostListQuery } from '@/lib/schema';
import { createPost, listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q') ?? '';

  const parsed = PostListQuery.safeParse({ q: query });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'invalid query' },
      { status: 400 }
    );
  }

  return NextResponse.json(await listPosts(parsed.data.q));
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
