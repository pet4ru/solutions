import { TypingInput, type TypingInputType } from './schema';

export type ParseTypingResult =
  | { ok: true; value: TypingInputType }
  | { ok: false; error: string };

export function parseTyping(raw: unknown): ParseTypingResult {
  const parsed = TypingInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'invalid typing event' };
  }
  return { ok: true, value: parsed.data };
}
