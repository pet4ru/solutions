import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PostEditor } from '@/components/PostEditor';
import { getPost } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) notFound();

  return (
    <section className="card">
      <Link href={`/posts/${post.id}`}>← К посту</Link>
      <h1>Редактирование поста</h1>
      <PostEditor post={post} />
    </section>
  );
}
