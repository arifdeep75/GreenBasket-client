import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/admin-overview";
import { AdminTransactions } from "@/components/dashboard/admin-transactions";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ManagerProvisioner } from "@/components/dashboard/manager-provisioner";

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
      <div className="space-y-6">
        <AdminOverview />
        <AdminTransactions />
        <ManagerProvisioner />
      </div>
    </DashboardShell>
  );
}
