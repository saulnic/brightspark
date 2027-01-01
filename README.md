# BrightSpark

BrightSpark is a modular learning game for early-primary learners.

This repository is the source of truth for the application, Supabase schema/migrations, learning engine, content, progression and rewards.

## Auth and bot protection

BrightSpark uses passwordless email sign-in with Supabase. The sign-in form supports optional Cloudflare Turnstile. **Do not enable Supabase CAPTCHA enforcement before the application and its sign-in flow have been updated and tested** — otherwise users may not be able to sign in.

To enable Turnstile:

1. Create a Cloudflare Turnstile widget for each permitted deployment hostname. Copy its **public site key** and **private secret key**.
2. Configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public site key only) in the appropriate Vercel environment. Redeploy and confirm the challenge appears and the sign-in form requires a completed token.
3. In the Supabase Auth dashboard's Bot and Abuse Protection settings, select Cloudflare Turnstile and enter the **secret** key (never commit it or place it in a `NEXT_PUBLIC_` variable).
4. Test the sign-in email request, resulting email callback, expired challenge, and failed challenge before enabling enforcement in production.

When `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is absent, the widget is not shown, and current passwordless sign-in behavior is preserved.

## Security migrations

Migration `20270101220420_restrict_privileged_trigger_function_execution.sql` records an already-applied production hardening change. It removes client-role `EXECUTE` permissions from internal trigger functions `handle_new_auth_user` and `rls_auto_enable`, while leaving owner execution intact. Supabase Security Advisor privileged-function warnings were cleared after the live migration.
