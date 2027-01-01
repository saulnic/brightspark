"use client";

import { FormEvent, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import TurnstileWidget, {
  TURNSTILE_CONFIGURED,
  type TurnstileHandle,
} from "@/app/components/TurnstileWidget";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (TURNSTILE_CONFIGURED && !captchaToken) {
      setError("Please complete the human verification.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=/home`,
          ...(TURNSTILE_CONFIGURED ? { captchaToken } : {}),
        },
      });

      if (authError) throw authError;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send sign-in email.");
    } finally {
      setBusy(false);
      if (TURNSTILE_CONFIGURED) turnstileRef.current?.reset();
    }
  }

  return (
    <main className="authShell">
      <section className="authCard">
        <div className="brandMark">✨</div>
        <p className="eyebrow">BrightSpark</p>
        <h1>{sent ? "Check your email" : "Welcome"}</h1>

        {sent ? (
          <>
            <p className="muted">
              We sent a secure sign-in link to <strong>{email}</strong>.
            </p>
            <button className="secondaryButton" onClick={() => setSent(false)}>
              Use another email
            </button>
          </>
        ) : (
          <form onSubmit={submit} className="authForm">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
            <TurnstileWidget
              ref={turnstileRef}
              onTokenChange={setCaptchaToken}
              onError={setError}
            />
            {error ? <p className="formError">{error}</p> : null}
            <button className="primaryButton" disabled={busy}>
              {busy ? "Sending…" : "Email me a sign-in link"}
            </button>
          </form>
        )}

        <p className="finePrint">
          No password to remember. Your learner history stays with your account
          across devices.
        </p>
      </section>
    </main>
  );
}
