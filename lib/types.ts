export interface Post {
  id: string;
  title: string;
  body: string;
  author: string;
  created_at: string;
}

export interface Message {
  id: string;
  author: string;
  text: string;
  created_at: string;
  /** Soft-delete: строка остаётся в БД, но в историю и в UI не попадает. */
  deleted: boolean;
}

/** События, которые hub рассылает подписчикам SSE. */
export type ChatEvent =
  | ({ type: 'message' } & Message)
  | { type: 'deleted'; id: string };

export interface Db {
  posts: Post[];
  messages: Message[];
}
