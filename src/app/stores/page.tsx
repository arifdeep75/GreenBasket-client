import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreDirectory } from "@/components/shop/store-directory";

export default function StoresPage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1">
        <StoreDirectory />
      </main>
      <SiteFooter />
    </div>
  );
}
