import Link from 'next/link';
import { Pagination } from '@/components/Pagination';
import { PostForm } from '@/components/PostForm';
import { parsePagination } from '@/lib/pagination';
import { listPostsPage } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: { limit?: string; offset?: string };
}) {
  const page = parsePagination({
    limit: searchParams.limit,
    offset: searchParams.offset,
  });
  const { items, total } = await listPostsPage(page);

  return (
    <section>
      <h1>Блог</h1>
      <PostForm />

      {total === 0 ? (
        <p className="muted">Постов пока нет — создайте первый.</p>
      ) : (
        <>
          <p className="muted">
            Показано {page.offset + 1}–{page.offset + items.length} из {total}
          </p>

          {items.length === 0 ? (
            <p className="muted">
              На этой странице постов нет. <Link href="/">В начало</Link>
            </p>
          ) : (
            <ul className="posts">
              {items.map((post) => (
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

          <Pagination limit={page.limit} offset={page.offset} total={total} />
        </>
      )}
    </section>
  );
}
