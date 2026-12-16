import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  CircleDashed,
  ClipboardList,
  Store,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Manager dashboard",
  description: "Your GreenBasket store manager workspace for products and orders.",
};

const setupSteps: { title: string; description: string; icon: LucideIcon; done: boolean }[] = [
  {
    title: "Create your manager account",
    description: "Your account is active and verified with the store manager role.",
    icon: BadgeCheck,
    done: true,
  },
  {
    title: "Set up your storefront",
    description:
      "Add your store name, story, delivery areas and opening hours in the stores milestone.",
    icon: Store,
    done: false,
  },
  {
    title: "Stock the shelves",
    description:
      "List fresh produce, pantry staples and daily essentials with prices and stock counts.",
    icon: Boxes,
    done: false,
  },
  {
    title: "Start receiving orders",
    description:
      "Accept incoming baskets, update their status and watch your neighbourhood shop grow.",
    icon: ClipboardList,
    done: false,
  },
];

const previewStats: { label: string; value: string; icon: LucideIcon; tone: string }[] = [
  {
    label: "Products listed",
    value: "—",
    icon: Boxes,
    tone: "bg-fresh-soft text-forest",
  },
  {
    label: "Orders today",
    value: "—",
    icon: ClipboardList,
    tone: "bg-orange-soft text-forest",
  },
  {
    label: "Store revenue",
    value: "—",
    icon: TrendingUp,
    tone: "bg-coral-soft text-forest",
  },
];

export default function ManagerDashboardPage() {
  return (
    <DashboardShell
      role="manager"
      eyebrow="Manager dashboard"
      title="Your storefront starts here."
      description="Welcome to your manager workspace. Your account is ready — here's how you'll bring your neighbourhood store online with GreenBasket."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {previewStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className="rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft"
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-2xl ${stat.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] text-forest">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-muted">{stat.label}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-[1.75rem] border border-line/80 bg-white p-6 shadow-soft sm:p-7">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
            Getting your store ready
          </h2>
          <p className="mt-1 text-sm text-muted">
            Four simple steps from sign-up to your first delivery.
          </p>

          <ol className="mt-6 space-y-3">
            {setupSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className={`flex items-start gap-4 rounded-[1.4rem] border p-4 ${
                    step.done
                      ? "border-fresh/30 bg-fresh-soft/60"
                      : "border-line/70 bg-cream/70"
                  }`}
                >
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                      step.done
                        ? "bg-forest text-orange"
                        : "bg-white text-forest shadow-soft"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[1rem] font-bold tracking-[-0.015em] text-forest">
                        {index + 1}. {step.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] ${
                          step.done
                            ? "bg-forest text-cream"
                            : "bg-cream-deep text-muted"
                        }`}
                      >
                        {step.done ? (
                          <BadgeCheck className="h-3 w-3" aria-hidden />
                        ) : (
                          <CircleDashed className="h-3 w-3" aria-hidden />
                        )}
                        {step.done ? "Done" : "Up next"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <Link
            href="/#for-stores"
            className="group mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
          >
            See store partner benefits
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </section>

        <aside className="relative overflow-hidden rounded-[1.75rem] bg-orange p-6 text-forest-deep shadow-soft">
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-cream/25"
          />
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest text-orange">
            <Store className="h-5 w-5" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-lg font-bold tracking-[-0.02em]">
            While you wait
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-deep/80">
            Gather a few photos of your shelves and your three best-selling
            items. They&apos;ll make your storefront shine when setup opens.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
          >
            Back to storefront
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </aside>
      </div>
    </DashboardShell>
  );
}
