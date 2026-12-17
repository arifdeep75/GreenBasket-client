"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, Leaf, Mail } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  asRole,
  dashboardPath,
  friendlyAuthError,
  safeNextPath,
} from "@/lib/auth";
import {
  AuthAlert,
  AuthDivider,
  GoogleButton,
  PasswordField,
  SubmitButton,
  TextField,
} from "./auth-ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  email?: string;
  password?: string;
};

const CUSTOMER_ONLY_PATHS = new Set(["/cart", "/checkout", "/wishlist"]);

function resolveLoginDestination(role: string | null | undefined, nextPath: string | null): string {
  const signedInRole = asRole(role);
  const isCustomerOnly =
    nextPath !== null &&
    (CUSTOMER_ONLY_PATHS.has(nextPath) || nextPath.startsWith("/checkout/"));
  if (signedInRole !== "user" && isCustomerOnly) {
    return dashboardPath(signedInRole);
  }
  return nextPath ?? dashboardPath(signedInRole);
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const oauthFailed = searchParams.get("error") === "google";
  const justReset = searchParams.get("reset") === "1";
  const justRegistered = searchParams.get("registered") === "1";
  const registeredManager = justRegistered && searchParams.get("role") === "manager";
  const cartAuthRequired = searchParams.get("reason") === "cart";

  const { data: session, isPending } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(
    oauthFailed
      ? "Google sign-in couldn't be completed. Please try again or use your email and password."
      : null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(resolveLoginDestination(session.user.role, nextPath));
    }
  }, [isPending, session, nextPath, router]);

  const registerHref = nextPath
    ? `/register?next=${encodeURIComponent(nextPath)}`
    : "/register";

  function validate(): boolean {
    const nextErrors: FieldErrors = {};
    const cleanEmail = email.trim();

    if (!cleanEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) nextErrors.password = "Enter your password.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields and try again.");
      return false;
    }
    return true;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: remember,
      });

      if (error) {
        const message = friendlyAuthError(error.message);
        setFormError(message);
        toast.error(message);
        setSubmitting(false);
        return;
      }

      toast.success("Welcome back to GreenBasket!");
      router.replace(resolveLoginDestination(data?.user?.role, nextPath));
      router.refresh();
    } catch {
      const message =
        "We couldn't sign you in right now. Please check your connection and try again.";
      setFormError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    if (googleLoading) return;
    setFormError(null);
    setGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: nextPath ?? "/dashboard",
        errorCallbackURL: "/login?error=google",
      });

      if (error) {
        const message = friendlyAuthError(error.message);
        setGoogleLoading(false);
        setFormError(message);
        toast.error(message);
      }
    } catch {
      const message =
        "We couldn't reach Google right now. Please check your connection and try again.";
      setGoogleLoading(false);
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest">
        <Leaf className="h-3.5 w-3.5" aria-hidden />
        Welcome back
      </span>
      <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.35rem]">
        Sign in to your basket
      </h1>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">
        Your local stores, saved details and fresh picks are waiting for you.
      </p>

      <div className="mt-7 space-y-4">
        {justRegistered && !formError ? (
          <AuthAlert variant="success">
            {registeredManager
              ? "Your store manager account and store are ready. Sign in below to open your manager dashboard."
              : "Your account is ready. Sign in below to open your dashboard."}
          </AuthAlert>
        ) : null}
        {justReset && !formError ? (
          <AuthAlert variant="success">
            Password updated. Sign in with your new password.
          </AuthAlert>
        ) : null}
        {cartAuthRequired && !formError && !justRegistered && !justReset ? (
          <AuthAlert variant="info">
            Please log in to add products to your cart.
          </AuthAlert>
        ) : null}
        {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

        <GoogleButton onClick={handleGoogle} loading={googleLoading} />
        <AuthDivider />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <TextField
            id="login-email"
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
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={errors.email}
            disabled={submitting}
            autoFocus
          />

          <PasswordField
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={errors.password}
            disabled={submitting}
          />

          <div className="-mt-1 flex justify-end">
            <Link
              href="/forgot-password"
              className="rounded text-xs font-semibold text-forest underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-forest-soft"
            >
              Forgot password?
            </Link>
          </div>

          <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-muted">
            <input
              type="checkbox"
              name="remember"
              className="peer sr-only"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              disabled={submitting}
            />
            <span className="grid h-5 w-5 place-items-center rounded-md border border-line bg-white text-transparent transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-cream peer-focus-visible:ring-2 peer-focus-visible:ring-fresh peer-focus-visible:ring-offset-2">
              <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden />
            </span>
            Keep me signed in
          </label>

          <SubmitButton loading={submitting} loadingText="Signing in…">
            Sign in
            <ArrowRight className="h-4 w-4" aria-hidden />
          </SubmitButton>
        </form>

        <p className="pt-1 text-center text-sm text-muted">
          New to GreenBasket?{" "}
          <Link
            href={registerHref}
            className="font-bold text-forest underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-forest-soft"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
