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

/** Событие «печатает…»: в БД не пишется, живёт только в hub. */
export const TypingInput = z.object({
  author: z.string().trim().min(1, 'author is required').max(50),
  client_id: z.string().trim().min(1, 'client_id is required').max(64),
});

export type PostInputType = z.infer<typeof PostInput>;
export type MessageInputType = z.infer<typeof MessageInput>;
export type TypingInputType = z.infer<typeof TypingInput>;
