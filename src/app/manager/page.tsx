import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ManagerDashboard } from "@/components/dashboard/manager-dashboard";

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
      <ManagerDashboard />
    </DashboardShell>
  );
}
