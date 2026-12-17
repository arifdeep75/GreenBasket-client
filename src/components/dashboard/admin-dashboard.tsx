"use client";

import { CreditCard, LayoutDashboard, Store, UserRound } from "lucide-react";
import { AdminManagers } from "./admin-managers";
import { AdminOverview } from "./admin-overview";
import { AdminTransactions } from "./admin-transactions";
import { DashboardTabs, type DashboardTab } from "./dashboard-tabs";
import { ProfilePanel } from "./profile-panel";

export function AdminDashboard() {
  const tabs: DashboardTab[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      content: <AdminOverview />,
    },
    {
      id: "transactions",
      label: "Transactions",
      icon: CreditCard,
      content: <AdminTransactions />,
    },
    {
      id: "managers",
      label: "Managers & stores",
      icon: Store,
      content: <AdminManagers />,
    },
    {
      id: "profile",
      label: "Profile",
      icon: UserRound,
      content: <ProfilePanel />,
    },
  ];

  return <DashboardTabs ariaLabel="Admin dashboard sections" tabs={tabs} />;
}
