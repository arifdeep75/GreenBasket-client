import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

type BrandLogoProps = {
  inverted?: boolean;
};

export function BrandLogo({ inverted = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      aria-label="GreenBasket home"
      className="group inline-flex items-center gap-3 rounded-2xl"
    >
      <span
        className={`relative grid h-11 w-11 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 ${
          inverted ? "bg-cream text-forest" : "bg-forest text-cream"
        }`}
      >
        <ShoppingBasket
          className={`h-5 w-5 ${inverted ? "text-forest" : "text-fresh"}`}
          strokeWidth={2.3}
          aria-hidden
        />
        <span
          aria-hidden
          className={`absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 bg-orange ${
            inverted ? "border-forest" : "border-cream"
          }`}
        />
      </span>
      <span
        className={`font-display text-[1.35rem] font-extrabold tracking-[-0.035em] ${
          inverted ? "text-cream" : "text-forest"
        }`}
      >
        GreenBasket
      </span>
    </Link>
  );
}
