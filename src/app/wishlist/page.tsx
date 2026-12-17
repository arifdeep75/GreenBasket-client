import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WishlistBrowser } from "@/components/shop/wishlist-browser";

export default function WishlistPage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1"><WishlistBrowser /></main>
      <SiteFooter />
    </div>
  );
}
