import { PostInput, type PostInputType } from './schema';

/** Верхняя граница пачки: защищает и запрос (4 параметра на пост), и UI. */
export const MAX_IMPORT_ITEMS = 500;

export interface ImportIssue {
  index: number;
  error: string;
}

export type ImportResult =
  | { ok: true; value: PostInputType[] }
  | { ok: false; error: string; details?: ImportIssue[] };

/**
 * Разбирает тело запроса импорта: ожидается JSON-массив постов.
 * Валидация поэлементная — в details попадают индексы и причины.
 */
export function parsePostsPayload(text: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'invalid JSON' };
  }

  if (!Array.isArray(data)) {
    return { ok: false, error: 'expected an array of posts' };
  }

  if (data.length > MAX_IMPORT_ITEMS) {
    return { ok: false, error: `too many posts: max ${MAX_IMPORT_ITEMS}` };
  }

  const value: PostInputType[] = [];
  const details: ImportIssue[] = [];

  data.forEach((item, index) => {
    const parsed = PostInput.safeParse(item);
    if (parsed.success) {
      value.push(parsed.data);
    } else {
      details.push({
        index,
        error: parsed.error.issues[0]?.message ?? 'invalid post',
      });
    }
  });

  if (details.length > 0) {
    return { ok: false, error: `invalid posts: ${details.length}`, details };
  }

  return { ok: true, value };
}
