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

/** Страница списка постов: элементы + общее количество для кнопок навигации. */
export interface PaginatedPosts {
  items: Post[];
  total: number;
  limit: number;
  offset: number;
}

export interface Db {
  posts: Post[];
  messages: Message[];
}
