/**
 * Готовит шаблон для ILIKE: обрезает пробелы, экранирует спецсимволы
 * (`\`, `%`, `_`) и оборачивает строку в `%...%`.
 * Возвращает null, если запрос пустой — тогда фильтр не применяется.
 */
export function likePattern(query: string): string | null {
  const value = query.trim();
  if (value.length === 0) return null;

  const escaped = value.replace(/[\\%_]/g, (char) => `\\${char}`);
  return `%${escaped}%`;
}
