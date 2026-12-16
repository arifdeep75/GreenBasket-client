import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Leaf } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";

const perks = [
  "One basket across your favourite local stores",
  "Freshness guaranteed on every order",
  "Track your delivery from shelf to doorstep",
];

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <div className="flex-1 lg:grid lg:grid-cols-[minmax(0,44%)_minmax(0,56%)]">
        <aside className="relative hidden overflow-hidden bg-forest text-cream lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
          <Image
            src="/images/auth-fresh.jpg"
            alt=""
            fill
            sizes="44vw"
            className="object-cover opacity-65"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,56,39,0.94)_0%,rgba(15,56,39,0.58)_44%,rgba(15,56,39,0.96)_100%)]"
          />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
            <BrandLogo inverted />

            <div className="max-w-lg">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-cream/90">
                <Leaf className="h-3.5 w-3.5 text-orange" aria-hidden />
                Fresh groceries, thoughtfully delivered
              </span>
              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-cream xl:text-[3.15rem]">
                Good food starts with a{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 text-orange">fresh</span>
                  <span
                    aria-hidden
                    className="absolute bottom-1 left-0 h-1.5 w-full -rotate-1 rounded-full bg-cream/35"
                  />
                </span>{" "}
                basket.
              </h2>
              <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-cream/80">
                Join GreenBasket to shop neighbourhood stores, gather everyday
                essentials in one place and have them delivered with care.
              </p>

              <ul className="mt-8 space-y-3.5">
                {perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-3 text-sm text-cream/90">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange text-forest-deep">
                      <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>

            <p className="inline-flex items-center gap-2 text-xs font-medium text-cream/65">
              <Leaf className="h-4 w-4 text-orange" aria-hidden />
              Locally sourced · Carefully packed · Delivered fresh
            </p>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col px-5 pb-8 pt-6 sm:px-8 lg:px-12 xl:px-20">
          <div className="flex items-center justify-between gap-4">
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <Link
              href="/"
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-4 py-2 text-sm font-semibold text-forest transition-colors hover:border-forest/25 hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to home
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-[27rem] flex-1 flex-col justify-center py-8 sm:py-10">
            {children}
          </div>
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
