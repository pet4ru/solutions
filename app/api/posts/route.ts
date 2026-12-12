import { NextResponse } from 'next/server';
import { parsePost } from '@/lib/post-input';
import { PostTagQuery } from '@/lib/schema';
import { createPost, listPosts } from '@/lib/store';
import { parsePostTags } from '@/lib/tags';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('tag') ?? '';

  const parsed = PostTagQuery.safeParse({ tag: query });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'invalid query' },
      { status: 400 }
    );
  }

  return NextResponse.json(await listPosts(parsed.data.tag.toLowerCase()));
}

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  const parsed = parsePost(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const post = await createPost({ ...parsed.value, tags: parsePostTags(raw) });
  return NextResponse.json(post, { status: 201 });
}
