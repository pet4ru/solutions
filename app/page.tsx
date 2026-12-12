import Link from 'next/link';
import { PostForm } from '@/components/PostForm';
import { TagList } from '@/components/TagList';
import { listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: { tag?: string };
}) {
  const tag =
    typeof searchParams.tag === 'string' ? searchParams.tag.trim().toLowerCase() : '';
  const posts = await listPosts(tag);

  return (
    <section>
      <h1>Блог</h1>
      <PostForm />

      {tag !== '' && (
        <p className="muted">
          Фильтр по тегу: <span className="tag tag-active">#{tag}</span>{' '}
          <Link href="/">сбросить</Link>
        </p>
      )}

      {posts.length === 0 ? (
        <p className="muted">
          {tag !== ''
            ? 'Постов с таким тегом нет.'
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
              <TagList tags={post.tags} active={tag} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
