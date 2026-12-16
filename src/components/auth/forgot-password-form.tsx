"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, KeyRound, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { friendlyAuthError } from "@/lib/auth";
import { AuthAlert, SubmitButton, TextField } from "./auth-ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Enter your email address.");
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: requestError } = await authClient.requestPasswordReset({
        email: cleanEmail,
        redirectTo: "/reset-password",
      });

      if (requestError) {
        setFormError(friendlyAuthError(requestError.message));
        setSubmitting(false);
        return;
      }

      setSentTo(cleanEmail);
      setSubmitting(false);
    } catch {
      setFormError(
        "We couldn't send the reset email right now. Please check your connection and try again.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest">
        <KeyRound className="h-3.5 w-3.5" aria-hidden />
        Account recovery
      </span>
      <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.35rem]">
        Forgot your password?
      </h1>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">
        Enter the email linked to your GreenBasket account and we&apos;ll send
        you a secure link to choose a new password.
      </p>

      <div className="mt-7 space-y-4">
        {sentTo ? (
          <>
            <AuthAlert variant="success">
              If an account exists for{" "}
              <strong className="font-bold">{sentTo}</strong>, a password reset
              link is on its way. It expires in one hour.
            </AuthAlert>
            <div className="rounded-2xl border border-line bg-white p-4 text-sm leading-relaxed text-muted">
              Didn&apos;t get it? Check your spam folder, make sure the address
              is correct, or wait a minute before trying again.
            </div>
            <button
              type="button"
              onClick={() => setSentTo(null)}
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-forest/15 bg-white px-6 text-sm font-semibold text-forest transition-colors hover:border-forest/30 hover:bg-fresh-soft"
            >
              Use a different email
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

            <TextField
              id="forgot-email"
              label="Email address"
              icon={Mail}
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(undefined);
              }}
              error={error}
              disabled={submitting}
              autoFocus
            />

            <SubmitButton loading={submitting} loadingText="Sending reset link…">
              Send reset link
              <ArrowRight className="h-4 w-4" aria-hidden />
            </SubmitButton>
          </form>
        )}

        <p className="pt-1 text-center text-sm text-muted">
          Remembered it?{" "}
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-bold text-forest underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-forest-soft"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
