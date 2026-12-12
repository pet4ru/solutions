export type PostSort = 'date' | 'title';

const ORDER_BY: Record<PostSort, string> = {
  date: 'created_at DESC',
  title: 'title ASC',
};

/** Приводит произвольное значение ?sort к безопасному whitelist-значению. */
export function parseSort(raw: string | null | undefined): PostSort {
  return raw === 'title' ? 'title' : 'date';
}

/** SQL-фрагмент ORDER BY. Только константы из whitelist, без пользовательского ввода. */
export function postOrderBy(sort: PostSort): string {
  return ORDER_BY[sort];
}
