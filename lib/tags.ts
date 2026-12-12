import { TagsInput } from './schema';

export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 30;

/**
 * Нормализует теги: trim, нижний регистр, без пустых и дублей.
 * Вход — строка через запятую или массив строк.
 */
export function parseTags(input: string | string[] | undefined): string[] {
  const parts = Array.isArray(input) ? input : (input ?? '').split(',');
  const unique = new Set<string>();

  for (const part of parts) {
    const tag = part.trim().toLowerCase().slice(0, MAX_TAG_LENGTH);
    if (tag.length === 0) continue; // пустой тег игнорируется
    unique.add(tag);
    if (unique.size === MAX_TAGS) break;
  }

  return [...unique];
}

/** Достаёт tags из тела запроса и валидирует форму (zod), затем нормализует. */
export function parsePostTags(raw: unknown): string[] {
  const value =
    raw && typeof raw === 'object' && 'tags' in raw
      ? (raw as { tags?: unknown }).tags
      : undefined;

  const parsed = TagsInput.safeParse(value);
  return parseTags(parsed.success ? parsed.data : undefined);
}
