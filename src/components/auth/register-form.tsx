"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Camera,
  Check,
  Mail,
  ShoppingBasket,
  Sparkles,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  PASSWORD_HINT,
  dashboardPath,
  friendlyAuthError,
  getPasswordChecks,
  safeNextPath,
  type UserRole,
} from "@/lib/auth";
import {
  AuthAlert,
  AuthDivider,
  GoogleButton,
  PasswordChecklist,
  PasswordField,
  SubmitButton,
  TextField,
  cn,
} from "./auth-ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roleOptions: {
  value: UserRole;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "user",
    title: "Normal user",
    description: "Shop fresh from local stores",
    icon: ShoppingBasket,
  },
  {
    value: "manager",
    title: "Store manager",
    description: "Sell with your own storefront",
    icon: Store,
  },
];

type FieldErrors = {
  name?: string;
  email?: string;
  photoUrl?: string;
  password?: string;
  confirmPassword?: string;
};

function validatePhotoUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "Photo URL must start with http:// or https://.";
    }
    return null;
  } catch {
    return "Enter a full image URL, e.g. https://example.com/photo.jpg";
  }
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const roleParam = searchParams.get("role");
  const oauthFailed = searchParams.get("error") === "google";

  const { data: session, isPending } = authClient.useSession();

  const [role, setRole] = useState<UserRole>(
    roleParam === "manager" ? "manager" : "user",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(
    oauthFailed
      ? "Google sign-up couldn't be completed. Please try again or use the form below."
      : null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(nextPath ?? dashboardPath(session.user.role));
    }
  }, [isPending, session, nextPath, router]);

  const loginQuery = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
  const loginHref = `/login${loginQuery}`;
  const loginSuccessHref = `/login${loginQuery}${loginQuery ? "&" : "?"}registered=1`;

  function validate(): boolean {
    const nextErrors: FieldErrors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) nextErrors.name = "Enter your full name.";

    if (!cleanEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    const photoError = validatePhotoUrl(photoUrl);
    if (photoError) nextErrors.photoUrl = photoError;

    const checks = getPasswordChecks(password);
    if (!password) nextErrors.password = "Choose a password.";
    else if (!checks.length || !checks.uppercase || !checks.lowercase) {
      nextErrors.password = PASSWORD_HINT;
    }

    if (!confirmPassword) nextErrors.confirmPassword = "Re-enter your password.";
    else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords don't match yet.";
    }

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
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        image: photoUrl.trim() || undefined,
      });

      if (error) {
        const message = friendlyAuthError(error.message);
        setFormError(message);
        toast.error(message);
        setSubmitting(false);
        return;
      }

      // Registration succeeds, then the visitor signs in explicitly from the Login page.
      try {
        await authClient.signOut();
      } catch {
        // If sign-out fails the Login page still handles an existing session gracefully.
      }

      toast.success(
        role === "manager"
          ? "Store manager account created. Sign in to set up your store."
          : "Account created successfully. Sign in to start shopping.",
      );
      router.replace(loginSuccessHref);
      router.refresh();
    } catch {
      const message =
        "We couldn't create your account right now. Please check your connection and try again.";
      setFormError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    // Google sign-up always creates a customer account; store managers use email + password.
    if (role === "manager" || googleLoading) return;
    setFormError(null);
    setGoogleLoading(true);

    const errorCallbackURL = "/register?error=google";

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: nextPath ?? "/dashboard",
        errorCallbackURL,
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
      <span className="inline-flex items-center gap-2 rounded-full bg-orange-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest">
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        Join GreenBasket
      </span>
      <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.35rem]">
        Create your fresh account
      </h1>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">
        One account for fresh groceries, local stores and doorstep delivery.
      </p>

      <div className="mt-7 space-y-5">
        {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

        <div>
          <p id="role-label" className="text-sm font-semibold text-forest">
            I&apos;m joining as
          </p>
          <div
            role="radiogroup"
            aria-labelledby="role-label"
            className="mt-2 grid grid-cols-2 gap-3"
          >
            {roleOptions.map((option) => {
              const selected = role === option.value;
              const Icon = option.icon;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setRole(option.value);
                    setFormError(null);
                  }}
                  disabled={submitting}
                  className={cn(
                    "relative rounded-2xl border p-3.5 text-left transition-all duration-200 disabled:cursor-not-allowed",
                    selected
                      ? "border-forest bg-fresh-soft/70 shadow-soft ring-1 ring-forest"
                      : "border-line bg-white hover:border-forest/30 hover:bg-cream/60",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-xl transition-colors",
                      selected ? "bg-forest text-orange" : "bg-cream text-forest",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="mt-2.5 block font-display text-sm font-bold text-forest">
                    {option.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">
                    {option.description}
                  </span>
                  <span
                    className={cn(
                      "absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full border transition-colors",
                      selected
                        ? "border-forest bg-forest text-cream"
                        : "border-line bg-white text-transparent",
                    )}
                    aria-hidden
                  >
                    <Check className="h-3 w-3" strokeWidth={3.5} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <GoogleButton
            onClick={handleGoogle}
            loading={googleLoading}
            disabled={role === "manager"}
            label={role === "manager" ? "Google sign-up (customers)" : "Sign up with Google"}
          />
          {role === "manager" ? (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Google sign-up creates a customer account. Use email and password
              to register as a store manager.
            </p>
          ) : null}
        </div>

        <AuthDivider />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <TextField
            id="register-name"
            label="Full name"
            icon={UserRound}
            type="text"
            name="name"
            autoComplete="name"
            placeholder="e.g. Ayesha Rahman"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            error={errors.name}
            disabled={submitting}
            maxLength={60}
            autoFocus
          />

          <TextField
            id="register-email"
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
          />

          <TextField
            id="register-photo-url"
            label="Photo URL (optional)"
            icon={Camera}
            type="url"
            name="photoUrl"
            inputMode="url"
            autoComplete="photo"
            placeholder="https://example.com/your-photo.jpg"
            hint="Paste a link to a profile photo to personalise your account."
            value={photoUrl}
            onChange={(event) => {
              setPhotoUrl(event.target.value);
              if (errors.photoUrl) setErrors((prev) => ({ ...prev, photoUrl: undefined }));
            }}
            error={errors.photoUrl}
            disabled={submitting}
          />

          <div className="space-y-2.5">
            <PasswordField
              id="register-password"
              label="Password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a password"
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
            />
            <PasswordChecklist password={password} />
          </div>

          <PasswordField
            id="register-confirm-password"
            label="Confirm password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your password"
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

          <SubmitButton loading={submitting} loadingText="Creating your account…">
            Create account
            <ArrowRight className="h-4 w-4" aria-hidden />
          </SubmitButton>
        </form>

        <p className="text-center text-xs leading-relaxed text-muted">
          By creating an account you agree to receive order and account updates
          from GreenBasket. We never share your details.
        </p>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-bold text-forest underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-forest-soft"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
