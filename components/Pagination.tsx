import Link from 'next/link';

interface PaginationProps {
  limit: number;
  offset: number;
  total: number;
}

function pageHref(limit: number, offset: number): string {
  return `/?limit=${limit}&offset=${offset}`;
}

/** Навигация по страницам: обычные ссылки, клиентский JS не нужен. */
export function Pagination({ limit, offset, total }: PaginationProps) {
  const hasPrev = offset > 0;
  const hasNext = offset + limit < total;
  const current = Math.floor(offset / limit) + 1;
  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <nav className="pagination" aria-label="Навигация по страницам">
      <Link
        className="button"
        href={pageHref(limit, Math.max(0, offset - limit))}
        aria-disabled={!hasPrev}
        tabIndex={hasPrev ? undefined : -1}
      >
        ← Назад
      </Link>
      <span className="muted">
        Стр. {current} из {pages}
      </span>
      <Link
        className="button"
        href={pageHref(limit, offset + limit)}
        aria-disabled={!hasNext}
        tabIndex={hasNext ? undefined : -1}
      >
        Вперёд →
      </Link>
    </nav>
  );
}
