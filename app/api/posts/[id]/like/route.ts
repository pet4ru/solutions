import { NextRequest, NextResponse } from 'next/server';
import { getPost, incrementLikes } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) {
    return NextResponse.json({ error: 'post not found' }, { status: 404 });
  }

  const cookieName = `liked_${params.id}`;

  // Повторный лайк с того же клиента не увеличивает счётчик.
  if (request.cookies.get(cookieName)) {
    return NextResponse.json({ likes: post.likes, liked: true });
  }

  const likes = await incrementLikes(params.id);
  if (likes === null) {
    return NextResponse.json({ error: 'post not found' }, { status: 404 });
  }

  const response = NextResponse.json({ likes, liked: true });
  response.cookies.set(cookieName, '1', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
