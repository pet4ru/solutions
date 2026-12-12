import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ViewCounter } from '@/components/ViewCounter';
import { getPost } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) notFound();

  return (
    <article className="card">
      <Link href="/">← К списку</Link>
      <h1>{post.title}</h1>
      <p className="muted">
        {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')} ·{' '}
        <ViewCounter postId={post.id} initialViews={post.views} />
      </p>
      <p>{post.body}</p>
    </article>
  );
}
