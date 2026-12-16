import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/admin-overview";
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
      description="A live view of GreenBasket accounts and roles, served from the protected admin API. Richer marketplace analytics will join as orders and stores go live."
    >
      <div className="space-y-6">
        <AdminOverview />
        <ManagerProvisioner />
      </div>
    </DashboardShell>
  );
}
