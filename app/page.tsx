import Link from 'next/link';
import { PostForm } from '@/components/PostForm';
import { PostSearch } from '@/components/PostSearch';
import { listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = typeof searchParams.q === 'string' ? searchParams.q.trim() : '';
  const posts = await listPosts(q);

  return (
    <section>
      <h1>Блог</h1>
      <PostSearch initialQuery={q} />
      {q !== '' && (
        <p className="muted">
          По запросу «{q}» найдено: {posts.length}
        </p>
      )}
      <PostForm />

      {posts.length === 0 ? (
        <p className="muted">
          {q !== ''
            ? 'Ничего не найдено — попробуйте другой запрос.'
            : 'Постов пока нет — создайте первый.'}
        </p>
      ) : (
        <ul className="posts">
          {posts.map((post) => (
            <li key={post.id} className="card">
              <Link href={`/posts/${post.id}`}>
                <h3>{post.title}</h3>
              </Link>
              <p className="muted">
                {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
              </p>
              <p>{post.body.slice(0, 160)}{post.body.length > 160 ? '…' : ''}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
