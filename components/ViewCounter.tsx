'use client';

import { useEffect, useRef, useState } from 'react';

export function ViewCounter({
  postId,
  initialViews,
}: {
  postId: string;
  initialViews: number;
}) {
  const [views, setViews] = useState(initialViews);
  const counted = useRef(false);

  useEffect(() => {
    // Защита от двойного вызова эффекта в React StrictMode (dev).
    if (counted.current) return;
    counted.current = true;

    void fetch(`/api/posts/${postId}/view`, { method: 'POST' })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { views?: number };
        if (typeof data.views === 'number') setViews(data.views);
      })
      .catch(() => {
        /* счётчик не критичен для отображения поста */
      });
  }, [postId]);

  return <span>{views} просмотров</span>;
}
