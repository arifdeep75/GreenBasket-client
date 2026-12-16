"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  PASSWORD_HINT,
  friendlyAuthError,
  getPasswordChecks,
} from "@/lib/auth";
import {
  AuthAlert,
  PasswordChecklist,
  PasswordField,
  SubmitButton,
} from "./auth-ui";

type FieldErrors = {
  password?: string;
  confirmPassword?: string;
};

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const linkError = searchParams.get("error");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(
    linkError
      ? "This reset link is invalid or has expired. Please request a new one."
      : null,
  );
  const [submitting, setSubmitting] = useState(false);

  const hasToken = token.length > 0 && !linkError;

  function validate(): boolean {
    const nextErrors: FieldErrors = {};
    const checks = getPasswordChecks(password);

    if (!password) nextErrors.password = "Choose a new password.";
    else if (!checks.length || !checks.uppercase || !checks.lowercase) {
      nextErrors.password = PASSWORD_HINT;
    }

    if (!confirmPassword) nextErrors.confirmPassword = "Re-enter your new password.";
    else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords don't match yet.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !hasToken) return;

    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (error) {
        setFormError(friendlyAuthError(error.message));
        setSubmitting(false);
        return;
      }

      toast.success("Password updated. You can sign in now.");
      router.replace("/login?reset=1");
      router.refresh();
    } catch {
      setFormError(
        "We couldn't update your password right now. Please check your connection and try again.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-orange-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest">
        <KeyRound className="h-3.5 w-3.5" aria-hidden />
        Choose a new password
      </span>
      <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.35rem]">
        Set a fresh password
      </h1>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">
        Pick something strong and easy for you to remember. You&apos;ll use it
        the next time you sign in.
      </p>

      <div className="mt-7 space-y-4">
        {!hasToken ? (
          <>
            <AuthAlert variant="error">
              {formError ??
                "This password reset link is missing or invalid. Please request a new one."}
            </AuthAlert>
            <Link
              href="/forgot-password"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-colors hover:bg-forest-deep"
            >
              Request a new reset link
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError ? (
              <AuthAlert variant="error">
                {formError}{" "}
                <Link
                  href="/forgot-password"
                  className="font-bold underline underline-offset-2"
                >
                  Request a new link
                </Link>
              </AuthAlert>
            ) : null}

            <div className="space-y-2.5">
              <PasswordField
                id="reset-password"
                label="New password"
                name="newPassword"
                autoComplete="new-password"
                placeholder="Create a new password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errors.password || errors.confirmPassword) {
                    setErrors((prev) => ({
                      ...prev,
                      password: undefined,
                      confirmPassword: undefined,
                    }));
                  }
                }}
                error={errors.password}
                disabled={submitting}
                autoFocus
              />
              <PasswordChecklist password={password} />
            </div>

            <PasswordField
              id="reset-confirm-password"
              label="Confirm new password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              error={errors.confirmPassword}
              disabled={submitting}
            />

            <SubmitButton loading={submitting} loadingText="Updating password…">
              Update password
              <ArrowRight className="h-4 w-4" aria-hidden />
            </SubmitButton>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-forest/60" aria-hidden />
              For your security, every existing session will be signed out once
              your password changes.
            </p>
          </form>
        )}

        <p className="pt-1 text-center text-sm text-muted">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-bold text-forest underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-forest-soft"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
