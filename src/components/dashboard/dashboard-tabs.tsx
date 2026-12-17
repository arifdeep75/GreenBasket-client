"use client";

import { useId, useState } from "react";
import type { LucideIcon } from "lucide-react";

export type DashboardTab = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Optional count bubble, e.g. items currently in the cart. */
  badge?: number;
  content: React.ReactNode;
};

export function DashboardTabs({
  tabs,
  ariaLabel,
}: {
  tabs: DashboardTab[];
  ariaLabel: string;
}) {
  const baseId = useId();
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  if (!active) return null;

  return (
    <div>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="-mx-1 flex max-w-[calc(100vw-1.5rem)] gap-1.5 overflow-x-auto overscroll-x-contain rounded-[1.4rem] border border-line/80 bg-white/85 p-1.5 shadow-soft [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-full"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = tab.id === active.id;
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-[1.05rem] px-4 py-2.5 text-sm font-semibold transition-all ${
                selected
                  ? "bg-forest text-cream shadow-soft"
                  : "text-forest/80 hover:bg-fresh-soft hover:text-forest"
              }`}
            >
              <Icon className={`h-4 w-4 ${selected ? "text-orange" : "text-forest/60"}`} aria-hidden />
              {tab.label}
              {typeof tab.badge === "number" && tab.badge > 0 ? (
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.68rem] font-bold ${
                    selected ? "bg-cream text-forest" : "bg-orange text-forest"
                  }`}
                >
                  {tab.badge > 99 ? "99+" : tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        key={active.id}
        id={`${baseId}-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active.id}`}
        tabIndex={0}
        className="mt-6 min-w-0 outline-none"
      >
        {active.content}
      </div>
    </div>
  );
}
