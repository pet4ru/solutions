import Link from 'next/link';

interface TagListProps {
  tags: string[];
  /** Активный тег (из ?tag=) — подсвечивается. */
  active?: string;
}

/** Бейджи тегов; каждый ведёт на фильтр ?tag=. */
export function TagList({ tags, active = '' }: TagListProps) {
  if (tags.length === 0) return null;

  return (
    <p className="tags">
      {tags.map((tag) => (
        <Link
          key={tag}
          className={tag === active ? 'tag tag-active' : 'tag'}
          href={`/?tag=${encodeURIComponent(tag)}`}
        >
          #{tag}
        </Link>
      ))}
    </p>
  );
}
