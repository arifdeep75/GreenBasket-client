import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

export function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="GreenBasket home"
      className="group inline-flex items-center gap-3 rounded-2xl"
    >
      <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-forest text-cream transition-transform duration-300 group-hover:-rotate-6">
        <ShoppingBasket className="h-5 w-5 text-fresh" strokeWidth={2.3} aria-hidden />
        <span
          aria-hidden
          className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-cream bg-orange"
        />
      </span>
      <span className="font-display text-[1.35rem] font-extrabold tracking-[-0.035em] text-forest">
        GreenBasket
      </span>
    </Link>
  );
}
