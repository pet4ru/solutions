import { randomUUID } from 'node:crypto';
import { ensureDb, pool } from './db';
import type { Message, Post } from './types';

const POST_COLUMNS = 'id, title, body, author, created_at';
const MESSAGE_COLUMNS = 'id, author, text, created_at';

export async function listPosts(): Promise<Post[]> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${POST_COLUMNS} FROM posts ORDER BY created_at DESC`
  );
  return rows as Post[];
}

export async function getPost(id: string): Promise<Post | undefined> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${POST_COLUMNS} FROM posts WHERE id = $1`,
    [id]
  );
  return rows[0] as Post | undefined;
}

export async function createPost(input: {
  title: string;
  body: string;
  author: string;
}): Promise<Post> {
  await ensureDb();
  const { rows } = await pool.query(
    `INSERT INTO posts (id, title, body, author)
     VALUES ($1, $2, $3, $4)
     RETURNING ${POST_COLUMNS}`,
    [randomUUID(), input.title, input.body, input.author]
  );
  return rows[0] as Post;
}

/**
 * Пакетная вставка постов одним INSERT: атомарно (без частично применённой пачки)
 * и с параметризованным SQL. Порядок строк в RETURNING не гарантирован.
 */
export async function importPosts(
  inputs: ReadonlyArray<{ title: string; body: string; author: string }>
): Promise<Post[]> {
  if (inputs.length === 0) return [];
  await ensureDb();

  const values: string[] = [];
  const params: string[] = [];
  inputs.forEach((input, index) => {
    const base = index * 4;
    values.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`);
    params.push(randomUUID(), input.title, input.body, input.author);
  });

  const { rows } = await pool.query(
    `INSERT INTO posts (id, title, body, author)
     VALUES ${values.join(', ')}
     RETURNING ${POST_COLUMNS}`,
    params
  );
  return rows as Post[];
}

export async function deletePost(id: string): Promise<boolean> {
  await ensureDb();
  const { rowCount } = await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0;
}

export async function listMessages(limit = 50): Promise<Message[]> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${MESSAGE_COLUMNS} FROM messages ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return (rows as Message[]).reverse();
}

export async function createMessage(input: {
  author: string;
  text: string;
}): Promise<Message> {
  await ensureDb();
  const { rows } = await pool.query(
    `INSERT INTO messages (id, author, text)
     VALUES ($1, $2, $3)
     RETURNING ${MESSAGE_COLUMNS}`,
    [randomUUID(), input.author, input.text]
  );
  return rows[0] as Message;
}
