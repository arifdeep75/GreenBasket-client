import Link from "next/link";
import { Leaf, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./brand-logo";

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "Shop all groceries", href: "/shop" },
  { label: "Special offers", href: "/shop?offers=1" },
  { label: "Categories", href: "/#categories" },
  { label: "Why GreenBasket", href: "/#why-us" },
];

const accountLinks = [
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/register" },
  { label: "Register as a store manager", href: "/register?role=manager" },
  { label: "My shopping cart", href: "/cart" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-forest text-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fresh/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-[5rem] rotate-12 bg-orange/10"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-8 pt-14 sm:px-8 lg:px-10 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr_0.9fr_1fr]">
          <div>
            <BrandLogo inverted />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/70">
              Fresh groceries from neighbourhood stores, gathered in one basket
              and delivered thoughtfully to your door.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-cream/90">
              <Leaf className="h-3.5 w-3.5 text-fresh" aria-hidden />
              Locally sourced · Carefully packed
            </div>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-cream/50">
              Explore
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/80 transition-colors hover:text-orange"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-cream/50">
              Account
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/80 transition-colors hover:text-orange"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-cream/50">
              Good to know
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
                Free delivery on baskets over ৳1,000
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
                Cash on delivery available
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
                Secure online payments via SSLCommerz
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GreenBasket. Fresh groceries, thoughtfully delivered.</p>
          <p className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-fresh" aria-hidden />
            Secure checkout · Cash on delivery · SSLCommerz
          </p>
        </div>
      </div>
    </footer>
  );
}
