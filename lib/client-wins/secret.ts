import { serviceRoleClient } from '@/lib/workspace/db';

const cache = new Map<string, string>();

/**
 * A client's signing secret: the env var first, then Supabase Vault through
 * public.get_integration_secret (service_role only, allow-listed names).
 */
export async function winSecret(name: string): Promise<string> {
  const fromEnv = process.env[name]?.trim();
  if (fromEnv) return fromEnv;
  const cached = cache.get(name);
  if (cached) return cached;

  const db = serviceRoleClient();
  if (!db) return '';
  const { data, error } = await db.rpc('get_integration_secret', { p_name: name });
  if (error) {
    console.error('[client-wins] secret lookup failed', name, error.message);
    return '';
  }
  const value = typeof data === 'string' ? data.trim() : '';
  if (value) cache.set(name, value);
  return value;
}
