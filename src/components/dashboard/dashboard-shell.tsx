"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand-logo";
import { authClient } from "@/lib/auth-client";
import {
  ROLE_LABELS,
  asRole,
  dashboardPath,
  getFirstName,
  getInitials,
  type UserRole,
} from "@/lib/auth";

const roleTone: Record<UserRole, string> = {
  user: "bg-fresh-soft text-forest",
  manager: "bg-orange-soft text-forest",
  admin: "bg-coral-soft text-forest",
};

const roleIcon: Record<UserRole, typeof UserRound> = {
  user: UserRound,
  manager: Store,
  admin: ShieldCheck,
};

type DashboardShellProps = {
  role: UserRole;
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

function DashboardLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-fresh-soft/45 via-cream to-orange-soft/40">
      <header className="border-b border-line/70 bg-cream">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <BrandLogo />
          <span
            aria-hidden
            className="h-10 w-28 animate-pulse rounded-full bg-cream-deep"
          />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        <div aria-hidden className="animate-pulse">
          <div className="h-5 w-32 rounded-full bg-cream-deep" />
          <div className="mt-4 h-10 w-2/3 max-w-md rounded-2xl bg-cream-deep" />
          <div className="mt-3 h-4 w-full max-w-lg rounded-full bg-cream-deep/70" />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="h-32 rounded-3xl bg-cream-deep/70" />
            <div className="h-32 rounded-3xl bg-cream-deep/70" />
            <div className="h-32 rounded-3xl bg-cream-deep/70" />
          </div>
        </div>
        <span className="sr-only" role="status">
          Loading your dashboard…
        </span>
      </main>
    </div>
  );
}

export function DashboardShell({
  role,
  eyebrow,
  title,
  description,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const user = session?.user;
  const actualRole = asRole(user?.role);
  const hasAccess = Boolean(user) && actualRole === role;

  useEffect(() => {
    if (isPending || signingOut) return;

    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }

    if (actualRole !== role) {
      router.replace(dashboardPath(actualRole));
    }
  }, [isPending, signingOut, user, actualRole, role, pathname, router]);

  if (isPending || !user || !hasAccess) {
    return <DashboardLoading />;
  }

  const RoleIcon = roleIcon[role];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      toast.success("You have been signed out.");
      router.replace("/");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-fresh-soft/45 via-cream to-orange-soft/40">
      <header className="sticky top-0 z-40 border-b border-forest/10 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[4.5rem] w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <BrandLogo />
            <span className="hidden h-7 w-px bg-line sm:block" aria-hidden />
            <span className="hidden items-center gap-2 text-sm font-semibold text-muted xl:inline-flex">
              <LayoutDashboard className="h-4 w-4" aria-hidden />
              Dashboard
            </span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft md:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to storefront
            </Link>

            <Link
              href="/profile"
              title="Edit profile"
              aria-label="Edit profile"
              className="flex min-w-0 items-center gap-2.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-2 transition-colors hover:border-forest/25 hover:bg-fresh-soft sm:pr-3"
            >
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt=""
                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-cream">
                  {getInitials(user.name)}
                </span>
              )}
              <span className="hidden max-w-28 truncate text-sm font-semibold text-forest sm:inline">
                {getFirstName(user.name)}
              </span>
              <span
                className={`hidden rounded-full px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] md:inline ${roleTone[role]}`}
              >
                {ROLE_LABELS[role]}
              </span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-coral/25 bg-coral-soft px-3.5 text-sm font-semibold text-coral transition-colors hover:border-coral/50"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest shadow-soft">
                <RoleIcon className="h-3.5 w-3.5 text-orange" aria-hidden />
                {eyebrow}
              </span>
              <p className="mt-4 text-sm font-semibold text-forest-soft">
                Welcome back, {getFirstName(user.name)}
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.6rem]">
                {title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-muted">
                {description}
              </p>
            </div>
          </div>

          <div className="mt-9">{children}</div>
        </div>
      </main>

      <footer className="border-t border-line/70 py-6">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 GreenBasket · Signed in as {user.email}</p>
          <Link
            href="/"
            className="font-semibold text-forest underline decoration-orange decoration-2 underline-offset-4 sm:hidden"
          >
            Back to storefront
          </Link>
        </div>
      </footer>
    </div>
  );
}
