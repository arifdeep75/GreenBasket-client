import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Heart,
  MapPin,
  ReceiptText,
  ShoppingBasket,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "My dashboard",
  description: "Your GreenBasket customer dashboard for orders, baskets and deliveries.",
};

const quickStats: { label: string; value: string; icon: LucideIcon; tone: string }[] = [
  {
    label: "Active orders",
    value: "0",
    icon: Truck,
    tone: "bg-fresh-soft text-forest",
  },
  {
    label: "Saved baskets",
    value: "0",
    icon: Heart,
    tone: "bg-orange-soft text-forest",
  },
  {
    label: "Delivery addresses",
    value: "0",
    icon: MapPin,
    tone: "bg-coral-soft text-forest",
  },
];

const comingSoon: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Browse fresh picks",
    description:
      "Search seasonal produce, filter by category and add groceries from local stores to your basket.",
    icon: ShoppingBasket,
  },
  {
    title: "Track every order",
    description:
      "Follow your basket from packed to on the way, with cash on delivery or secure online payment.",
    icon: ReceiptText,
  },
  {
    title: "Grocery assistant",
    description:
      "Ask for recipe ideas, healthier swaps and smart top-ups for your weekly basket.",
    icon: Sparkles,
  },
];

export default function CustomerDashboardPage() {
  return (
    <DashboardShell
      role="user"
      eyebrow="Customer dashboard"
      title="Your fresh basket, all in one place."
      description="Orders, saved items and delivery details will live here as GreenBasket grows. For now, your account is ready and your details are secure."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {quickStats.map((stat) => {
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
          <div className="flex items-center gap-2.5">
            <Bell className="h-4.5 w-4.5 text-orange" aria-hidden />
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
              What&apos;s coming to your dashboard
            </h2>
          </div>

          <div className="mt-5 space-y-3">
            {comingSoon.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex items-start gap-4 rounded-[1.4rem] border border-line/70 bg-cream/70 p-4"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-forest shadow-soft">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-[1rem] font-bold tracking-[-0.015em] text-forest">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <Link
            href="/#categories"
            className="group mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
          >
            Explore categories
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </section>

        <aside className="relative overflow-hidden rounded-[1.75rem] bg-forest p-6 text-cream shadow-card">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-fresh/15"
          />
          <h2 className="font-display text-lg font-bold tracking-[-0.02em]">
            A quick tip
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cream/75">
            Orders over ৳1,000 are delivered free, so a weekly family basket is
            the easiest way to shop fresh and save.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-cream/90">
            <Truck className="h-3.5 w-3.5 text-orange" aria-hidden />
            Free delivery over ৳1,000
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
