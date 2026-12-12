'use client';

import { useRouter } from 'next/navigation';
import type { PostSort } from '@/lib/sort';

const LABELS: Record<PostSort, string> = {
  date: 'по дате',
  title: 'по заголовку',
};

export function SortSelect({ value }: { value: PostSort }) {
  const router = useRouter();

  function change(next: string) {
    const sort = next === 'title' ? 'title' : 'date';
    router.push(sort === 'date' ? '/' : `/?sort=${sort}`);
  }

  return (
    <label className="muted">
      Сортировка:{' '}
      <select value={value} onChange={(event) => change(event.target.value)}>
        {(['date', 'title'] as const).map((sort) => (
          <option key={sort} value={sort}>
            {LABELS[sort]}
          </option>
        ))}
      </select>
    </label>
  );
}
