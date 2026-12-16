import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  Check,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Tag,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

const trustItems: {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: string;
}[] = [
  {
    icon: Truck,
    title: "Fast home delivery",
    description: "At your door in about 60 minutes.",
    tone: "bg-fresh-soft text-forest",
  },
  {
    icon: Leaf,
    title: "Freshness guaranteed",
    description: "Not fresh? We'll make it right.",
    tone: "bg-orange-soft text-forest",
  },
  {
    icon: Banknote,
    title: "Free delivery over ৳1,000",
    description: "On every qualifying basket.",
    tone: "bg-coral-soft text-forest",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    description: "Cash on delivery or pay online safely.",
    tone: "bg-fresh-soft text-forest",
  },
];

export function TrustStrip() {
  return (
    <section aria-label="Why shoppers trust GreenBasket" className="relative bg-cream pb-2">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.06} y={16}>
                <div className="flex h-full items-start gap-4 rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${item.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-[0.98rem] font-bold tracking-[-0.015em] text-forest">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-snug text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const categories = [
  {
    name: "Fresh Vegetables",
    tag: "Leafy & crisp",
    blurb: "Everyday greens, roots and salad staples.",
    image: "/images/cat-vegetables.jpg",
    alt: "Fresh cabbage, broccoli, eggplant and zucchini",
  },
  {
    name: "Seasonal Fruits",
    tag: "Sweet & ripe",
    blurb: "Local favourites and imported treats.",
    image: "/images/cat-fruits.jpg",
    alt: "A colourful platter of sliced seasonal fruits and berries",
  },
  {
    name: "Dairy & Eggs",
    tag: "Farm fresh",
    blurb: "Milk, yoghurt, cheese and free-range eggs.",
    image: "/images/cat-dairy.jpg",
    alt: "A bottle of milk and a bowl of eggs on a bright kitchen table",
  },
  {
    name: "Bakery & Breads",
    tag: "Baked today",
    blurb: "Sourdough loaves, buns and morning bakes.",
    image: "/images/cat-bakery.jpg",
    alt: "Rustic artisan bread loaves with flour",
  },
  {
    name: "Rice, Grains & Pulses",
    tag: "Pantry heroes",
    blurb: "Rice, lentils, flour and whole grains.",
    image: "/images/cat-grains.jpg",
    alt: "A bowl of mixed wild and brown rice",
  },
  {
    name: "Snacks & Pantry",
    tag: "Quick bites",
    blurb: "Crisps, biscuits, pasta and everyday staples.",
    image: "/images/cat-pantry.jpg",
    alt: "Fresh cooking ingredients arranged on a wooden table",
  },
  {
    name: "Beverages & Juices",
    tag: "Cool & refreshing",
    blurb: "Juices, soft drinks, tea and coffee.",
    image: "/images/cat-beverages.jpg",
    alt: "A glass of lemon and mint drink",
  },
  {
    name: "Oils, Sauces & Spreads",
    tag: "Finishing touches",
    blurb: "Cold-pressed oils, vinegars and dips.",
    image: "/images/cat-oils.jpg",
    alt: "Glass bottles of golden oils and vinegars",
  },
];

export function CategoryShowcase() {
  return (
    <section id="categories" className="bg-cream py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
              <span className="h-px w-6 bg-orange" aria-hidden />
              Browse the aisles
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-4xl lg:text-[2.85rem]">
              Everything fresh, gathered in one basket.
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-muted lg:pb-1">
            From crisp morning greens to the pantry staples you reach for every
            day — explore the aisles waiting inside your neighbourhood stores.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Reveal key={category.name} delay={(index % 4) * 0.06} y={20}>
              <Link
                href={`/shop?category=${encodeURIComponent(category.name)}`}
                aria-label={`Shop ${category.name}`}
                className="group relative block aspect-[4/4.7] overflow-hidden rounded-[1.85rem] bg-forest shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card sm:aspect-[4/4.3]"
              >
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/35 to-transparent"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-cream px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.13em] text-forest shadow-soft sm:left-4 sm:top-4">
                  {category.tag}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <h3 className="font-display text-[1.08rem] font-bold leading-tight tracking-[-0.02em] text-cream sm:text-xl">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-cream/80 sm:text-sm">
                    {category.blurb}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-orange">
                    Shop now
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const reasons: {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: string;
}[] = [
  {
    icon: Leaf,
    title: "Fresh and Quality Products",
    description:
      "Produce is sourced in small batches from trusted local stores, so every basket arrives crisp, ripe and full of flavour.",
    tone: "bg-fresh-soft text-forest",
  },
  {
    icon: Wallet,
    title: "Affordable Prices",
    description:
      "Fair everyday prices, weekly discounts and clear savings on every product — no hidden charges at checkout.",
    tone: "bg-orange-soft text-forest",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    description:
      "Carefully packed baskets reach your doorstep in about 60 minutes, with free delivery on orders over ৳1,000.",
    tone: "bg-coral-soft text-forest",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    description:
      "Pay with cash on delivery or securely online through SSLCommerz — your details always stay protected.",
    tone: "bg-fresh-soft text-forest",
  },
];

export function WhyChoose() {
  return (
    <section
      id="why-us"
      className="relative scroll-mt-24 overflow-hidden border-y border-line/70 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.94fr_1.06fr] lg:gap-16 lg:px-10">
        <Reveal className="relative mx-auto w-full max-w-[29rem] pb-8 lg:max-w-none">
          <div
            aria-hidden
            className="absolute -left-5 -top-5 h-28 w-28 rounded-[2rem] bg-fresh/20 sm:h-36 sm:w-36"
          />
          <div className="relative aspect-[4/4.6] w-[86%] overflow-hidden rounded-[2.25rem] border-[5px] border-white bg-cream shadow-card sm:rounded-[2.75rem]">
            <Image
              src="/images/why-fresh.jpg"
              alt="A woven basket filled with fresh vegetables, bananas and tomatoes"
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 60vw, 85vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-1 right-0 hidden aspect-[4/4.4] w-[45%] overflow-hidden rounded-[2rem] border-[5px] border-white bg-cream shadow-card sm:block">
            <Image
              src="/images/delivery.jpg"
              alt="A delivery courier handing a package to a customer"
              fill
              sizes="(min-width: 1024px) 16vw, 30vw"
              className="object-cover"
            />
          </div>

          <div className="absolute right-2 top-5 z-10 rotate-3 rounded-2xl bg-orange px-4 py-3 text-forest-deep shadow-soft sm:right-4">
            <p className="font-display text-2xl font-extrabold leading-none">100%</p>
            <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.14em]">
              fresh promise
            </p>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
              <span className="h-px w-6 bg-orange" aria-hidden />
              Why choose GreenBasket
            </span>
            <h2 className="mt-4 max-w-xl font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-4xl lg:text-[2.85rem]">
              Good food, chosen with care.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              We built GreenBasket around a simple idea: grocery shopping should
              feel as fresh as the food you bring home. Here is what makes the
              difference.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {reasons.map((reason, index) => {
              const Icon = reason.icon;
              return (
                <Reveal key={reason.title} delay={index * 0.07} y={18}>
                  <article className="h-full rounded-[1.6rem] border border-line/80 bg-cream/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-forest/15 hover:bg-cream">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-2xl ${reason.tone}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-display text-[1.05rem] font-bold tracking-[-0.02em] text-forest">
                      {reason.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {reason.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    number: "01",
    title: "Fill your basket",
    description:
      "Pick your favourite local store, browse fresh categories and add everyday essentials to your basket.",
    icon: ShoppingBasket,
  },
  {
    number: "02",
    title: "Checkout your way",
    description:
      "Pay securely online with cards and mobile banking through SSLCommerz — or simply choose cash on delivery.",
    icon: Tag,
  },
  {
    number: "03",
    title: "Track it to your door",
    description:
      "Follow your order from packed to on the way, then receive it fresh at your delivery address.",
    icon: Truck,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 overflow-hidden bg-forest py-16 text-cream sm:py-20 lg:py-24"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fresh/10" />
        <div className="absolute -bottom-28 left-1/4 h-72 w-72 rotate-12 rounded-[6rem] bg-orange/10" />
        <div className="absolute right-[12%] top-1/2 hidden h-16 w-16 rotate-12 rounded-2xl bg-cream/5 lg:block" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:px-10">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-orange">
            <span className="h-px w-6 bg-orange" aria-hidden />
            How it works
          </span>
          <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-cream sm:text-4xl lg:text-[2.85rem]">
            From their shelves to your kitchen.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-cream/75 sm:text-lg">
            Three simple steps stand between you and a basket of fresh
            groceries — no queues, no parking, no heavy bags.
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-orange text-forest-deep">
                <Sparkles className="h-4.5 w-4.5" aria-hidden />
              </span>
              <div>
                <p className="font-display text-base font-bold text-cream">
                  Our freshness promise
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-cream/70">
                  If something arrives less than fresh, tell us within 24 hours
                  and we&apos;ll make it right — no lengthy forms, no fuss.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-orange px-6 py-3.5 text-sm font-semibold text-forest-deep shadow-soft transition-all hover:-translate-y-0.5 hover:bg-[#f7b23f]"
            >
              Shop fresh groceries
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <Link
              href="/register"
              className="rounded-full px-2 py-2 text-sm font-semibold text-cream/85 underline decoration-cream/30 decoration-2 underline-offset-4 transition-colors hover:text-orange hover:decoration-orange"
            >
              New here? Create an account
            </Link>
          </div>
        </Reveal>

        <ol className="flex flex-col gap-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.number} delay={index * 0.08} y={20}>
                <li className="group flex gap-5 rounded-[1.85rem] bg-cream p-6 text-ink shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card sm:gap-6 sm:p-7">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-forest font-display text-lg font-extrabold text-orange transition-transform duration-300 group-hover:-rotate-6">
                    {step.number}
                  </span>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-display text-xl font-bold tracking-[-0.025em] text-forest sm:text-[1.35rem]">
                        {step.title}
                      </h3>
                      <Icon className="h-4.5 w-4.5 text-forest/40" aria-hidden />
                    </div>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                      {step.description}
                    </p>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

const partnerPerks = [
  "A digital storefront for your neighbourhood shop",
  "Reach nearby homes without building an app",
  "Manage products, orders and payouts in one place",
];

export function StorePartnerCTA() {
  return (
    <section id="for-stores" className="scroll-mt-24 bg-cream py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2.25rem] border border-line bg-white shadow-card sm:rounded-[2.75rem] lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[280px] bg-forest lg:min-h-[480px]">
              <Image
                src="/images/store-partner.jpg"
                alt="A well-stocked neighbourhood grocery store with fresh produce"
                fill
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-cream px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest shadow-soft">
                For local stores
              </span>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
                <span className="h-px w-6 bg-orange" aria-hidden />
                Become a partner
              </span>
              <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-4xl">
                Have a store? Let&apos;s grow it together.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
                GreenBasket gives neighbourhood grocers a beautiful digital
                storefront and a steady stream of nearby customers — while you
                keep doing what you do best.
              </p>

              <ul className="mt-6 space-y-3">
                {partnerPerks.map((perk) => (
                  <li key={perk} className="flex items-start gap-3 text-sm text-ink">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-fresh-soft text-forest">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/register?role=manager"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
                >
                  Register as a store manager
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <Link
                  href="/login"
                  className="rounded-full px-2 py-2 text-sm font-semibold text-forest underline decoration-forest/25 decoration-2 underline-offset-4 transition-colors hover:decoration-forest"
                >
                  Manager login
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function LocalPromise() {
  const promises: { icon: LucideIcon; title: string; description: string }[] = [
    {
      icon: HeartHandshake,
      title: "Support local, every day",
      description:
        "Every basket sends money back to neighbourhood grocers, bakers and dairy farms — not distant warehouses.",
    },
    {
      icon: Sparkles,
      title: "Packed with care",
      description:
        "Orders are checked and packed by hand at your chosen store, so soft fruits and leafy greens arrive in great shape.",
    },
    {
      icon: Leaf,
      title: "Less waste, more freshness",
      description:
        "Stores stock to demand, which means shorter shelf lives for waste and longer freshness in your kitchen.",
    },
  ];

  return (
    <section aria-labelledby="local-promise-heading" className="bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
            <span className="h-px w-6 bg-orange" aria-hidden />
            The GreenBasket difference
            <span className="h-px w-6 bg-orange" aria-hidden />
          </span>
          <h2
            id="local-promise-heading"
            className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-4xl"
          >
            A shorter journey from farm to fork.
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
          {promises.map((promise, index) => {
            const Icon = promise.icon;
            return (
              <Reveal key={promise.title} delay={index * 0.08} y={18}>
                <article className="h-full rounded-[1.75rem] border border-line/80 bg-cream/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-forest/15 hover:bg-cream hover:shadow-soft">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest text-orange">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.02em] text-forest">
                    {promise.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {promise.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
