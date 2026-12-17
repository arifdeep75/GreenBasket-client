import type { Metadata } from "next";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "GreenBasket administration overview for accounts and roles.",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return (
    <DashboardShell
      role="admin"
      eyebrow="Admin dashboard"
      title="The whole marketplace at a glance."
      description="Live account, store, product, order, and paid-revenue totals from the protected admin API."
    >
      <AdminDashboard />
    </DashboardShell>
  );
}
