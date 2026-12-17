"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Camera,
  Mail,
  MapPin,
  ShoppingBasket,
  Sparkles,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  PASSWORD_HINT,
  dashboardPath,
  friendlyAuthError,
  getPasswordChecks,
  safeNextPath,
} from "@/lib/auth";
import {
  AuthAlert,
  AuthDivider,
  GoogleButton,
  PasswordChecklist,
  PasswordField,
  SubmitButton,
  TextField,
} from "./auth-ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SignupRole = "user" | "manager";

type FieldErrors = {
  name?: string;
  email?: string;
  photoUrl?: string;
  password?: string;
  confirmPassword?: string;
  storeName?: string;
  storeAddress?: string;
};

type SignUpPayload = Parameters<typeof authClient.signUp.email>[0] & {
  storeName?: string;
  storeAddress?: string;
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
  const oauthFailed = searchParams.get("error") === "google";

  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<SignupRole>("user");
  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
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

  function validate(): boolean {
    const nextErrors: FieldErrors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanStoreName = storeName.trim();
    const cleanStoreAddress = storeAddress.trim();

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

    if (role === "manager") {
      if (cleanStoreName.length < 2 || cleanStoreName.length > 100) {
        nextErrors.storeName = "Enter your store name (2 to 100 characters).";
      }
      if (cleanStoreAddress.length < 4 || cleanStoreAddress.length > 200) {
        nextErrors.storeAddress = "Enter your store address (4 to 200 characters).";
      }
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
      const payload: SignUpPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        image: photoUrl.trim() || undefined,
        ...(role === "manager"
          ? { storeName: storeName.trim(), storeAddress: storeAddress.trim() }
          : {}),
      };
      const { error } = await authClient.signUp.email(payload);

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
          ? "Store manager account and store created. Sign in to manage your store."
          : "Account created successfully. Sign in to start shopping.",
      );

      const successParams = new URLSearchParams();
      if (nextPath) successParams.set("next", nextPath);
      successParams.set("registered", "1");
      if (role === "manager") successParams.set("role", "manager");
      router.replace(`/login?${successParams.toString()}`);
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
    if (googleLoading) return;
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
        Sign up as a normal user to shop fresh groceries, or as a Store Manager to
        run your own grocery store on GreenBasket.
      </p>

      <div className="mt-7 space-y-5">
        {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

        <GoogleButton onClick={handleGoogle} loading={googleLoading} label="Sign up with Google" />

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

          <fieldset disabled={submitting}>
            <legend className="text-sm font-semibold text-forest">
              Account type
            </legend>
            <div className="mt-1.5 grid gap-2.5 sm:grid-cols-2">
              <label
                className={`relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-fresh/25 ${
                  role === "user"
                    ? "border-forest bg-fresh-soft/70 shadow-soft"
                    : "border-line bg-white hover:border-forest/25"
                } ${submitting ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={role === "user"}
                  onChange={() => setRole("user")}
                  className="sr-only"
                />
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    role === "user"
                      ? "bg-forest text-orange"
                      : "bg-cream text-forest/70"
                  }`}
                >
                  <ShoppingBasket className="h-4 w-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-forest">
                    Normal User
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    Shop groceries from local stores
                  </span>
                </span>
              </label>

              <label
                className={`relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-fresh/25 ${
                  role === "manager"
                    ? "border-forest bg-fresh-soft/70 shadow-soft"
                    : "border-line bg-white hover:border-forest/25"
                } ${submitting ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <input
                  type="radio"
                  name="role"
                  value="manager"
                  checked={role === "manager"}
                  onChange={() => {
                    setRole("manager");
                  }}
                  className="sr-only"
                />
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    role === "manager"
                      ? "bg-forest text-orange"
                      : "bg-cream text-forest/70"
                  }`}
                >
                  <Store className="h-4 w-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-forest">
                    Store Manager
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    Manage your own store, products and orders
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {role === "manager" ? (
            <div className="space-y-4 rounded-2xl border border-fresh/35 bg-fresh-soft/40 p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-forest">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-forest/70" aria-hidden />
                <span>
                  We&apos;ll create your store along with your account. You can start
                  adding products and managing orders as soon as you sign in.
                </span>
              </p>

              <TextField
                id="register-store-name"
                label="Store name"
                icon={Store}
                type="text"
                name="storeName"
                autoComplete="organization"
                placeholder="e.g. Dhaka Fresh Bazar"
                value={storeName}
                onChange={(event) => {
                  setStoreName(event.target.value);
                  if (errors.storeName) {
                    setErrors((prev) => ({ ...prev, storeName: undefined }));
                  }
                }}
                error={errors.storeName}
                disabled={submitting}
                maxLength={100}
              />

              <TextField
                id="register-store-address"
                label="Store address"
                icon={MapPin}
                type="text"
                name="storeAddress"
                autoComplete="street-address"
                placeholder="e.g. House 12, Road 5, Dhanmondi, Dhaka"
                value={storeAddress}
                onChange={(event) => {
                  setStoreAddress(event.target.value);
                  if (errors.storeAddress) {
                    setErrors((prev) => ({ ...prev, storeAddress: undefined }));
                  }
                }}
                error={errors.storeAddress}
                disabled={submitting}
                maxLength={200}
              />
            </div>
          ) : null}

          <SubmitButton
            loading={submitting}
            loadingText={
              role === "manager" ? "Creating your store account…" : "Creating your account…"
            }
          >
            {role === "manager" ? "Create store manager account" : "Create account"}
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
