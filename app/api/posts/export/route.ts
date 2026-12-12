import { listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

// GET /api/posts/export — выгрузка всех постов одним JSON-файлом.
// Пустой список отдаётся как `[]` (JSON.stringify([]) === '[]').
export async function GET() {
  const posts = await listPosts();
  const body = JSON.stringify(posts, null, 2);
  const day = new Date().toISOString().slice(0, 10);

  return new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="posts-${day}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
