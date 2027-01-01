-- Security hardening applied to production Supabase on 2027-01-02 AEDT.
-- Keep migration history and source control consistent with live permissions.
-- These are internal trigger/event-trigger functions, not client RPCs.
-- The database owner retains EXECUTE; trigger definitions are unchanged.
REVOKE EXECUTE ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
