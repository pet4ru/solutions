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
}

/** События, которые hub рассылает подписчикам SSE. */
export type ChatEvent =
  | ({ type: 'message' } & Message)
  | { type: 'typing'; author: string; client_id: string };

export interface Db {
  posts: Post[];
  messages: Message[];
}
