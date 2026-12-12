import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) notFound();

  return (
    <article className="card">
      <Link href="/">← К списку</Link>
      <h1>
        {post.title}
        {post.is_draft && <span className="badge">черновик</span>}
      </h1>
      <p className="muted">
        {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
      </p>
      <p>{post.body}</p>
    </article>
  );
}
