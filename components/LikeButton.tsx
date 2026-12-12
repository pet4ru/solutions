'use client';

import { useEffect, useState } from 'react';

export function LikeButton({
  postId,
  initialLikes,
}: {
  postId: string;
  initialLikes: number;
}) {
  const storageKey = `liked:${postId}`;
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(storageKey) === '1') setLiked(true);
  }, [storageKey]);

  async function like() {
    if (liked || busy) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
      if (!response.ok) return;
      const data = (await response.json()) as { likes?: number };
      if (typeof data.likes === 'number') setLikes(data.likes);
      setLiked(true);
      window.localStorage.setItem(storageKey, '1');
    } catch {
      /* сеть недоступна — состояние не меняем */
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={like} disabled={liked || busy} aria-pressed={liked}>
      {liked ? '♥' : '♡'} {likes}
    </button>
  );
}
