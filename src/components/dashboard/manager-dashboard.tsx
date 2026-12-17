"use client";

import { Boxes, ChartColumn, LayoutDashboard, PackageCheck, UserRound } from "lucide-react";
import { DashboardTabs, type DashboardTab } from "./dashboard-tabs";
import { ManagerAnalytics } from "./manager-analytics";
import { ManagerOrders } from "./manager-orders";
import { ManagerOverview } from "./manager-overview";
import { ManagerProducts } from "./manager-products";
import { ProfilePanel } from "./profile-panel";

export function ManagerDashboard() {
  const tabs: DashboardTab[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      content: <ManagerOverview />,
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: ChartColumn,
      content: <ManagerAnalytics />,
    },
    {
      id: "products",
      label: "My store products",
      icon: Boxes,
      content: <ManagerProducts />,
    },
    {
      id: "orders",
      label: "Manage orders",
      icon: PackageCheck,
      content: <ManagerOrders />,
    },
    {
      id: "profile",
      label: "Profile",
      icon: UserRound,
      content: <ProfilePanel />,
    },
  ];

  return <DashboardTabs ariaLabel="Manager dashboard sections" tabs={tabs} />;
}
