import { z } from 'zod';

export const PostInput = z.object({
  title: z.string().trim().min(1, 'title is required').max(200),
  body: z.string().trim().min(1, 'body is required').max(10000),
  author: z.string().trim().min(1, 'author is required').max(100),
});

export const MessageInput = z.object({
  author: z.string().trim().min(1, 'author is required').max(50),
  text: z.string().trim().min(1, 'text is required').max(2000),
});

/** Теги принимаются строкой через запятую или массивом строк. */
export const TagsInput = z
  .union([z.string().max(500), z.array(z.string().max(200)).max(50)])
  .optional();

/** Query-параметры списка постов: ?tag= — фильтр по тегу. */
export const PostTagQuery = z.object({
  tag: z.string().trim().max(50, 'tag must be at most 50 characters').optional().default(''),
});

export type PostInputType = z.infer<typeof PostInput>;
export type MessageInputType = z.infer<typeof MessageInput>;
export type PostTagQueryType = z.infer<typeof PostTagQuery>;
