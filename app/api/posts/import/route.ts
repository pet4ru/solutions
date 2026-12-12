import { NextResponse } from 'next/server';
import { parsePostsPayload } from '@/lib/post-import';
import { importPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

// POST /api/posts/import — принимает JSON-массив постов.
// 400: битый JSON, не массив, ошибка валидации хотя бы одного элемента.
export async function POST(request: Request) {
  const text = await request.text();
  const parsed = parsePostsPayload(text);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, details: parsed.details ?? [] },
      { status: 400 }
    );
  }

  const posts = await importPosts(parsed.value);
  return NextResponse.json({ imported: posts.length, posts }, { status: 201 });
}
