'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const DEBOUNCE_MS = 300;

/**
 * Поле поиска с debounce: через 300 мс после ввода обновляет ?q= в URL,
 * серверный компонент перерисовывает список.
 */
export function PostSearch({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const applied = useRef(initialQuery);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === applied.current) return;

    const timer = setTimeout(() => {
      applied.current = trimmed;
      router.replace(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/', {
        scroll: false,
      });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, router]);

  return (
    <div>
      <input
        type="search"
        aria-label="Поиск постов"
        placeholder="Поиск по заголовку и тексту"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </div>
  );
}
