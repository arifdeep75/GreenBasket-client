"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, Store, UserRound } from "lucide-react";
import { ProfilePanel } from "@/components/dashboard/profile-panel";
import { ROLE_LABELS, asRole, dashboardPath, getFirstName, type UserRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";

const roleIcon: Record<UserRole, typeof UserRound> = {
  user: UserRound,
  manager: Store,
  admin: ShieldCheck,
};

export function ProfilePageView() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?next=${encodeURIComponent("/profile")}`);
    }
  }, [isPending, session, router]);

  if (isPending || !session?.user) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <div aria-hidden className="animate-pulse">
          <div className="h-5 w-32 rounded-full bg-cream-deep" />
          <div className="mt-4 h-10 w-2/3 max-w-md rounded-2xl bg-cream-deep" />
          <div className="mt-3 h-4 w-full max-w-lg rounded-full bg-cream-deep/70" />
          <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="h-96 rounded-[1.6rem] bg-white" />
            <div className="space-y-6">
              <div className="h-96 rounded-[1.6rem] bg-white" />
              <div className="h-72 rounded-[1.6rem] bg-white" />
            </div>
          </div>
        </div>
        <span className="sr-only" role="status">
          Loading your profile…
        </span>
      </div>
    );
  }

  const user = session.user;
  const role = asRole(user.role);
  const RoleIcon = roleIcon[role];
  const homePath = dashboardPath(role);

  return (
    <section className="bg-gradient-to-br from-fresh-soft/45 via-cream to-orange-soft/40 pb-16 pt-10 sm:pb-20 sm:pt-12">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest shadow-soft">
              <RoleIcon className="h-3.5 w-3.5 text-orange" aria-hidden />
              {ROLE_LABELS[role]} profile
            </span>
            <p className="mt-4 text-sm font-semibold text-forest-soft">
              Manage your account, {getFirstName(user.name)}
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.5rem]">
              Profile &amp; security
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-muted">
              Update your name, profile photo, contact details and password in one place.
            </p>
          </div>

          <Link
            href={homePath}
            className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-forest shadow-soft transition-colors hover:border-forest/25 hover:bg-fresh-soft sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to dashboard
          </Link>
        </div>

        <div className="mt-8">
          <ProfilePanel />
        </div>
      </div>
    </section>
  );
}
