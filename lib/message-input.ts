import {
  MessageDeleteInput,
  MessageInput,
  type MessageDeleteInputType,
  type MessageInputType,
} from './schema';

export type ParseResult =
  | { ok: true; value: MessageInputType }
  | { ok: false; error: string };

export type ParseDeleteResult =
  | { ok: true; value: MessageDeleteInputType }
  | { ok: false; error: string };

export function parseMessage(raw: unknown): ParseResult {
  const parsed = MessageInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'invalid message' };
  }
  return { ok: true, value: parsed.data };
}

export function parseMessageDelete(raw: unknown): ParseDeleteResult {
  const parsed = MessageDeleteInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'invalid delete request' };
  }
  return { ok: true, value: parsed.data };
}
