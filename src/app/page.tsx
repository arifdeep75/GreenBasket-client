import { HeroSlider } from "@/components/home/hero-slider";
import { FeaturedProducts } from "@/components/home/featured-products";
import { SpecialOffers } from "@/components/home/special-offers";
import { CategoryShowcase } from "@/components/home/category-showcase";
import {
  HowItWorks,
  LocalPromise,
  TrustStrip,
  WhyChoose,
} from "@/components/home/home-sections";
import { JoinCTA } from "@/components/home/join-cta";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1">
        <HeroSlider />
        <TrustStrip />
        <FeaturedProducts />
        <CategoryShowcase />
        <SpecialOffers />
        <WhyChoose />
        <HowItWorks />
        <LocalPromise />
        <JoinCTA />
      </main>
      <SiteFooter />
    </div>
  );
}
