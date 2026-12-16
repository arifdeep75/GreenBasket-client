"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  LockKeyhole,
  type LucideIcon,
} from "lucide-react";
import { getPasswordChecks } from "@/lib/auth";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const inputBase =
  "h-12 w-full rounded-2xl border bg-white pl-11 pr-4 text-[0.95rem] text-ink placeholder:text-muted/55 transition-all duration-200 outline-none focus:border-forest focus:ring-4 focus:ring-fresh/20 disabled:cursor-not-allowed disabled:bg-cream/60";

function inputTone(hasError: boolean): string {
  return hasError
    ? "border-coral/60 bg-coral-soft/20 focus:border-coral focus:ring-coral/15"
    : "border-line hover:border-forest/25";
}

type FieldFrameProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelAction?: React.ReactNode;
  children: React.ReactNode;
};

function FieldFrame({ id, label, error, hint, labelAction, children }: FieldFrameProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-forest">
          {label}
        </label>
        {labelAction}
      </div>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral"
        >
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextFieldProps = {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
  labelAction?: React.ReactNode;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "className">;

export function TextField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  labelAction,
  ...inputProps
}: TextFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} labelAction={labelAction}>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-4 top-1/2 h-[1.1rem] w-[1.1rem] -translate-y-1/2 text-forest/45"
          aria-hidden
        />
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(inputBase, inputTone(Boolean(error)))}
          {...inputProps}
        />
      </div>
    </FieldFrame>
  );
}

type PasswordFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelAction?: React.ReactNode;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "className" | "type">;

export function PasswordField({
  id,
  label,
  error,
  hint,
  labelAction,
  ...inputProps
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} labelAction={labelAction}>
      <div className="relative">
        <LockKeyhole
          className="pointer-events-none absolute left-4 top-1/2 h-[1.1rem] w-[1.1rem] -translate-y-1/2 text-forest/45"
          aria-hidden
        />
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(inputBase, inputTone(Boolean(error)), "pr-12")}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-muted transition-colors hover:bg-cream hover:text-forest"
        >
          {visible ? (
            <EyeOff className="h-[1.1rem] w-[1.1rem]" aria-hidden />
          ) : (
            <Eye className="h-[1.1rem] w-[1.1rem]" aria-hidden />
          )}
        </button>
      </div>
    </FieldFrame>
  );
}

export function AuthAlert({
  variant = "error",
  children,
  className,
}: {
  variant?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  const tone =
    variant === "error"
      ? "border-coral/25 bg-coral-soft text-[#8a3b26]"
      : variant === "success"
        ? "border-fresh/30 bg-fresh-soft text-forest"
        : "border-line bg-cream text-forest";

  const Icon = variant === "error" ? AlertCircle : variant === "success" ? CheckCircle2 : Info;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium leading-relaxed",
        tone,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function PasswordChecklist({ password }: { password: string }) {
  const checks = getPasswordChecks(password);
  const items = [
    { label: "6+ characters", ok: checks.length },
    { label: "Uppercase letter", ok: checks.uppercase },
    { label: "Lowercase letter", ok: checks.lowercase },
  ];

  return (
    <div className="rounded-2xl border border-line/80 bg-cream/70 px-4 py-3">
      <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">
        Your password needs
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
        {items.map((item) => (
          <li
            key={item.label}
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-semibold transition-colors",
              item.ok ? "text-forest" : "text-muted",
            )}
          >
            <span
              className={cn(
                "grid h-4 w-4 place-items-center rounded-full transition-colors",
                item.ok ? "bg-fresh text-white" : "bg-cream-deep text-muted/70",
              )}
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden />
            </span>
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-[1.1rem] w-[1.1rem]", className)} aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.28a12 12 0 0 0 0 10.74l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function GoogleButton({
  onClick,
  disabled,
  loading,
  label = "Continue with Google",
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-soft transition-all hover:border-forest/25 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-55"
    >
      {loading ? (
        <LoaderCircle className="h-[1.1rem] w-[1.1rem] animate-spin text-forest" aria-hidden />
      ) : (
        <GoogleIcon />
      )}
      {loading ? "Connecting to Google…" : label}
    </button>
  );
}

export function AuthDivider({ label = "or continue with email" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="h-px flex-1 bg-line" aria-hidden />
      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
        {label}
      </span>
      <span className="h-px flex-1 bg-line" aria-hidden />
    </div>
  );
}

export function SubmitButton({
  loading,
  children,
  loadingText,
}: {
  loading: boolean;
  children: React.ReactNode;
  loadingText: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-70"
    >
      {loading ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function AuthFormSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-5 w-32 rounded-full bg-cream-deep" />
      <div className="mt-4 h-10 w-3/4 rounded-2xl bg-cream-deep" />
      <div className="mt-3 h-4 w-full rounded-full bg-cream-deep/70" />
      <div className="mt-8 space-y-4">
        <div className="h-12 w-full rounded-2xl bg-cream-deep/70" />
        <div className="h-12 w-full rounded-2xl bg-cream-deep/70" />
        <div className="h-12 w-full rounded-full bg-cream-deep" />
      </div>
    </div>
  );
}
