export type UserRole = "user" | "manager" | "admin";

export const USER_ROLES: UserRole[] = ["user", "manager", "admin"];

export const ROLE_LABELS: Record<UserRole, string> = {
  user: "Customer",
  manager: "Store manager",
  admin: "Administrator",
};

export const PASSWORD_HINT =
  "Use at least 6 characters with one uppercase and one lowercase letter.";

export function asRole(role: string | null | undefined): UserRole {
  return role === "manager" || role === "admin" ? role : "user";
}

export function dashboardPath(role?: string | null): string {
  if (role === "admin") return "/admin";
  if (role === "manager") return "/manager";
  return "/dashboard";
}

/**
 * Only allow same-origin, relative redirect targets after authentication.
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;

  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\")) return null;

  const pathname = trimmed.split(/[?#]/)[0];
  if (["/login", "/register", "/forgot-password", "/reset-password"].includes(pathname)) {
    return null;
  }

  return trimmed;
}

export type PasswordChecks = {
  length: boolean;
  uppercase: boolean;
  lowercase: boolean;
};

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    length: password.length >= 6,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
  };
}

export function isStrongPassword(password: string): boolean {
  const checks = getPasswordChecks(password);
  return checks.length && checks.uppercase && checks.lowercase;
}

export function getInitials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

export function getFirstName(name: string | null | undefined): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "there";
}

export function formatMemberSince(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function friendlyAuthError(message?: string | null): string {
  const raw = (message ?? "").trim();
  const normalized = raw.toLowerCase();

  if (normalized.includes("invalid email or password")) {
    return "That email and password don't match. Please try again.";
  }
  if (normalized.includes("already exists") || normalized.includes("use another email")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (normalized.includes("invalid email")) {
    return "Please enter a valid email address.";
  }
  if (normalized.includes("password") && (normalized.includes("characters") || normalized.includes("uppercase"))) {
    return PASSWORD_HINT;
  }
  if (normalized.includes("too many")) {
    return "Too many attempts. Please wait a few seconds and try again.";
  }
  if (normalized.includes("invalid token") || normalized.includes("expired")) {
    return "This reset link is invalid or has expired. Please request a new one.";
  }

  return raw || "Something went wrong. Please try again.";
}
