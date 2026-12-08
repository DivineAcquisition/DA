import { createHmac, timingSafeEqual } from 'node:crypto';

export const MAX_SIGNATURE_AGE_SECONDS = 300;

/** `t=<unix>,v1=<hex>` → parts, or null for anything else. */
export function parseWinSignature(header: string | null | undefined): { timestamp: string; signature: string } | null {
  if (!header) return null;
  const parts = new Map<string, string>();
  for (const pair of header.split(',')) {
    const index = pair.indexOf('=');
    if (index === -1) continue;
    const name = pair.slice(0, index).trim();
    if (name && !parts.has(name)) parts.set(name, pair.slice(index + 1).trim());
  }
  const timestamp = parts.get('t');
  const signature = parts.get('v1');
  if (!timestamp || !/^\d{9,12}$/.test(timestamp)) return null;
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature)) return null;
  return { timestamp, signature: signature.toLowerCase() };
}

export function signWin(secret: string, timestamp: string, body: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

/**
 * HMAC-SHA256(secret, "<t>.<raw body>"), compared in constant time, and the
 * timestamp must be within five minutes so a captured request cannot be replayed.
 */
export function verifyWinSignature(input: {
  secret: string;
  header: string | null | undefined;
  body: string;
  nowMs?: number;
}): boolean {
  if (!input.secret) return false;
  const parsed = parseWinSignature(input.header);
  if (!parsed) return false;
  const age = Math.abs((input.nowMs ?? Date.now()) / 1000 - Number(parsed.timestamp));
  if (!Number.isFinite(age) || age > MAX_SIGNATURE_AGE_SECONDS) return false;
  const expected = Buffer.from(signWin(input.secret, parsed.timestamp, input.body), 'hex');
  const given = Buffer.from(parsed.signature, 'hex');
  return expected.length === given.length && timingSafeEqual(expected, given);
}
