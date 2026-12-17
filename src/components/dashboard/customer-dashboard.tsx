"use client";

import { ChartColumn, LayoutDashboard, PackageCheck, ShoppingBasket, UserRound } from "lucide-react";
import { CartView } from "@/components/cart/cart-view";
import { useCart } from "@/components/providers/cart-provider";
import { CustomerAnalytics } from "./customer-analytics";
import { CustomerOrders } from "./customer-orders";
import { CustomerOverview } from "./customer-overview";
import { DashboardTabs, type DashboardTab } from "./dashboard-tabs";
import { ProfilePanel } from "./profile-panel";

export function CustomerDashboard() {
  const { totalItems } = useCart();

  const tabs: DashboardTab[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      content: <CustomerOverview />,
    },
    {
      id: "orders",
      label: "My orders",
      icon: PackageCheck,
      content: <CustomerOrders />,
    },
    {
      id: "cart",
      label: "My cart",
      icon: ShoppingBasket,
      badge: totalItems,
      content: <CartView embedded />,
    },
    {
      id: "analytics",
      label: "Insights",
      icon: ChartColumn,
      content: <CustomerAnalytics />,
    },
    {
      id: "profile",
      label: "Profile",
      icon: UserRound,
      content: <ProfilePanel />,
    },
  ];

  return <DashboardTabs ariaLabel="Customer dashboard sections" tabs={tabs} />;
}
