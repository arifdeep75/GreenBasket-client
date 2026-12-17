"use client";

import { ChartColumn, CreditCard, LayoutDashboard, PackageOpen, Store, UserRound } from "lucide-react";
import { AdminAnalytics } from "./admin-analytics";
import { AdminCatalog } from "./admin-catalog";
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
      id: "analytics",
      label: "Analytics",
      icon: ChartColumn,
      content: <AdminAnalytics />,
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
      id: "catalog",
      label: "Stores & categories",
      icon: PackageOpen,
      content: <AdminCatalog />,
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
