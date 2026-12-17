"use client";

import { ChartColumn, CreditCard, LayoutDashboard, PackageOpen, Store, UserRound, Users } from "lucide-react";
import { AdminAnalytics } from "./admin-analytics";
import { AdminCatalog } from "./admin-catalog";
import { AdminCustomers } from "./admin-customers";
import { AdminManagers } from "./admin-managers";
import { AdminOverview } from "./admin-overview";
import { AdminTransactions } from "./admin-transactions";
import { DashboardTabs, type DashboardTab } from "./dashboard-tabs";
import { ProfilePanel } from "./profile-panel";
import { AdminCoupons } from "./admin-coupons";
import { TicketPercent } from "lucide-react";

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
      id: "customers",
      label: "Customers",
      icon: Users,
      content: <AdminCustomers />,
    },
    {
      id: "catalog",
      label: "Stores & categories",
      icon: PackageOpen,
      content: <AdminCatalog />,
    },
    {
      id: "coupons",
      label: "Coupons",
      icon: TicketPercent,
      content: <AdminCoupons />,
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
