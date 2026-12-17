import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProfilePageView } from "@/components/dashboard/profile-page-view";

export const metadata: Metadata = {
  title: "Edit profile",
  description: "View and update your GreenBasket profile information, photo and password.",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1">
        <ProfilePageView />
      </main>
      <SiteFooter />
    </div>
  );
}
