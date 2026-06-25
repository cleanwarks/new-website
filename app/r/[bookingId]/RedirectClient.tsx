"use client";

import { useEffect, useState } from "react";

interface RedirectClientProps {
  googleReviewUrl: string;
}

type RedirectState = "redirecting" | "stuck";

/**
 * Strategy:
 * 1. On Android, build an intent:// URL that forces Chrome to open,
 *    bypassing WhatsApp's in-app browser cookie jar (so existing Google
 *    login carries over).
 * 2. On iOS, there's no equivalent URL scheme trick that reliably escapes
 *    the in-app browser, so we show a one-tap instruction to use the
 *    in-app browser's own "Open in Safari" menu option, plus a fallback
 *    link.
 * 3. After ~2.5s, if we're still on this page (redirect didn't fire,
 *    common on iOS or older WebViews), swap to the "stuck" state with a
 *    big manual button + instructions instead of a silent hang.
 */
export default function RedirectClient({ googleReviewUrl }: RedirectClientProps) {
  const [state, setState] = useState<RedirectState>("redirecting");
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent;
    const androidMatch = /Android/i.test(ua);
    const iosMatch = /iPhone|iPad|iPod/i.test(ua);
    setIsIOS(iosMatch);

    if (androidMatch) {
      // Strip the scheme, build an Android intent URL targeting Chrome directly.
      const target = googleReviewUrl.replace(/^https?:\/\//, "");
      const intentUrl = `intent://${target}#Intent;scheme=https;package=com.android.chrome;end`;
      window.location.href = intentUrl;
    } else {
      // iOS / desktop / unknown: just go to the URL directly.
      // On iOS inside WhatsApp's in-app browser this still opens in-app,
      // but we give the user a manual escape hatch below if it doesn't progress.
      window.location.href = googleReviewUrl;
    }

    const timeout = setTimeout(() => setState("stuck"), 2500);
    return () => clearTimeout(timeout);
  }, [googleReviewUrl]);

  return (
    <main className="screen">
      <div className="card">
        <div className="logo">
          Clean<span className="logo-accent">Warks</span>
        </div>

        {state === "redirecting" ? (
          <>
            <div className="spinner" aria-hidden="true" />
            <p className="status">Opening your review page…</p>
          </>
        ) : (
          <>
            <p className="status">Almost there</p>
            <p className="hint">
              {isIOS
                ? 'Tap the "•••" menu at the top of this screen, then choose "Open in Safari" for the fastest experience.'
                : "Tap below to continue to Google Reviews."}
            </p>
            <a className="button" href={googleReviewUrl}>
              Continue to Google Reviews
            </a>
          </>
        )}
      </div>

      <style jsx>{`
        .screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fef8e1;
          padding: 24px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            sans-serif;
        }

        .card {
          width: 100%;
          max-width: 360px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }

        .logo {
          font-size: 22px;
          font-weight: 700;
          color: #106172;
          letter-spacing: -0.01em;
        }

        .logo-accent {
          color: #767744;
        }

        .spinner {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid #106172;
          border-top-color: #ffdc1d;
          animation: spin 0.8s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .spinner {
            animation: none;
          }
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .status {
          font-size: 16px;
          font-weight: 600;
          color: #106172;
          margin: 0;
        }

        .hint {
          font-size: 14px;
          color: #4a4a3f;
          line-height: 1.5;
          margin: 0;
        }

        .button {
          display: inline-block;
          margin-top: 4px;
          padding: 12px 24px;
          background: #106172;
          color: #fef8e1;
          font-size: 15px;
          font-weight: 600;
          border-radius: 8px;
          text-decoration: none;
        }

        .button:focus-visible {
          outline: 3px solid #ffdc1d;
          outline-offset: 2px;
        }
      `}</style>
    </main>
  );
}
