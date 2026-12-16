import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CustomerOverview } from "@/components/dashboard/customer-overview";

export const metadata: Metadata = {
  title: "My dashboard",
  description: "Your GreenBasket customer dashboard for orders, baskets and deliveries.",
};

export default function CustomerDashboardPage() {
  return (
    <DashboardShell
      role="user"
      eyebrow="Customer dashboard"
      title="Your orders, all in one place."
      description="Track your recent orders and check how many are pending, completed, or cancelled."
    >
      <CustomerOverview />
    </DashboardShell>
  );
}
