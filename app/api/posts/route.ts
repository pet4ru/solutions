import { NextResponse } from 'next/server';
import { parsePagination } from '@/lib/pagination';
import { parsePost } from '@/lib/post-input';
import { createPost, listPostsPage } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parsePagination({
    limit: searchParams.get('limit'),
    offset: searchParams.get('offset'),
  });

  const result = await listPostsPage(page);

  // Дублируем количество в заголовке — удобно для curl и клиентов, читающих массив.
  return NextResponse.json(result, {
    headers: { 'X-Total-Count': String(result.total) },
  });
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
