import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ManagerOverview } from "@/components/dashboard/manager-overview";
import { ManagerOrders } from "@/components/dashboard/manager-orders";
import { ManagerProducts } from "@/components/dashboard/manager-products";

export const metadata: Metadata = {
  title: "Manager dashboard",
  description: "Your GreenBasket store manager workspace for products and orders.",
};

export default function ManagerDashboardPage() {
  return (
    <DashboardShell
      role="manager"
      eyebrow="Manager dashboard"
      title="Your store's performance."
      description="Live inventory, order, and paid-sales totals for your assigned store."
    >
      <div className="space-y-10">
        <ManagerOverview />
        <ManagerProducts />
        <ManagerOrders />
      </div>
    </DashboardShell>
  );
}
