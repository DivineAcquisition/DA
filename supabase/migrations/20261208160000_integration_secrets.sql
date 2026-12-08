-- Signing secrets for machine doors, kept in Supabase Vault.
--
-- /api/webhooks/client-wins reads BACP_WINS_WEBHOOK_SECRET from the env first
-- and falls back to this function. Values are stored with
-- vault.create_secret(value, name) and never committed. Only service_role can
-- call it, and only allow-listed names are returned.

create or replace function public.get_integration_secret(p_name text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select ds.decrypted_secret
    from vault.decrypted_secrets ds
   where ds.name = p_name
     and p_name in ('BACP_WINS_WEBHOOK_SECRET')
   limit 1;
$$;

revoke all on function public.get_integration_secret(text) from public, anon, authenticated;
grant execute on function public.get_integration_secret(text) to service_role;
