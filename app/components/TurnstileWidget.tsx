"use client";

import Script from "next/script";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
          theme: "light" | "dark" | "auto";
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export const TURNSTILE_CONFIGURED = Boolean(siteKey);

export type TurnstileHandle = {
  reset: () => void;
};

type Props = {
  onTokenChange: (token: string) => void;
  onError: (message: string) => void;
};

/**
 * Optional Turnstile integration. Configure the site key in Vercel and
 * enable CAPTCHA with its matching secret in Supabase only after testing.
 * When the site key is absent, passwordless sign-in is unchanged.
 */
const TurnstileWidget = forwardRef<TurnstileHandle, Props>(
  function TurnstileWidget({ onTokenChange, onError }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const tokenChangeRef = useRef(onTokenChange);
    const errorRef = useRef(onError);

    useEffect(() => {
      tokenChangeRef.current = onTokenChange;
      errorRef.current = onError;
    }, [onTokenChange, onError]);

    const mountWidget = useCallback(() => {
      if (!siteKey || !window.turnstile || !containerRef.current || widgetIdRef.current) {
        return;
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (token) => {
          tokenChangeRef.current(token);
          errorRef.current("");
        },
        "expired-callback": () => tokenChangeRef.current(""),
        "error-callback": () => {
          tokenChangeRef.current("");
          errorRef.current("Human verification failed to load. Please try again.");
        },
      });
    }, []);

    useImperativeHandle(ref, () => ({
      reset() {
        if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
        tokenChangeRef.current("");
      },
    }), []);

    useEffect(() => {
      mountWidget();
      return () => {
        if (widgetIdRef.current) {
          window.turnstile?.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, [mountWidget]);

    if (!siteKey) return null;

    return (
      <>
        <Script
          id="brightspark-turnstile"
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={mountWidget}
        />
        <div ref={containerRef} aria-label="Human verification" style={{ display: "flex", justifyContent: "center" }} />
      </>
    );
  }
);

export default TurnstileWidget;
