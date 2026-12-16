"use client";

import { useEffect, useState } from "react";
import { CircleAlert, Database, RefreshCw, Server } from "lucide-react";

type HealthPayload = {
  success: boolean;
  service: string;
  status: "ok" | "degraded";
  environment: string;
  database: {
    connected: boolean;
    state: string;
  };
  uptimeSeconds: number;
  timestamp: string;
};

type ApiState = "checking" | "online" | "offline";

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

type HealthResult = {
  ok: boolean;
  payload: HealthPayload | null;
};

async function fetchHealth(): Promise<HealthResult> {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const payload = (await response.json()) as HealthPayload;
    return { ok: true, payload };
  } catch {
    return { ok: false, payload: null };
  }
}

export function SystemStatus() {
  const [apiState, setApiState] = useState<ApiState>("checking");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHealth() {
      const result = await fetchHealth();
      if (cancelled) return;

      setHealth(result.payload);
      setApiState(result.ok ? "online" : "offline");
      setCheckedAt(formatTime(new Date()));
    }

    void loadHealth();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const result = await fetchHealth();
    setHealth(result.payload);
    setApiState(result.ok ? "online" : "offline");
    setCheckedAt(formatTime(new Date()));
    setIsRefreshing(false);
  };

  const isOnline = apiState === "online";
  const isConnected = isOnline && health?.database.connected === true;
  const isChecking = apiState === "checking";

  const apiLabel = isChecking ? "Checking…" : isOnline ? "Online" : "Offline";
  const databaseLabel = isConnected
    ? "Connected"
    : isOnline
      ? "Not connected"
      : isChecking
        ? "Checking…"
        : "Unknown";

  const dotClassName = isChecking
    ? "bg-orange animate-pulse"
    : isConnected
      ? "bg-fresh"
      : isOnline
        ? "bg-orange"
        : "bg-coral";

  return (
    <div id="system-status" className="mt-6 scroll-mt-28" aria-live="polite">
      <div className="rounded-2xl border border-line bg-cream/70 p-2">
        <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-forest shadow-soft">
              <Server className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Express API</p>
              <p className="text-xs text-muted">Health endpoint · /api/health</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
            <span className={`h-2.5 w-2.5 rounded-full ${dotClassName}`} aria-hidden />
            {apiLabel}
          </span>
        </div>

        <div className="mx-3 h-px bg-line" aria-hidden />

        <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-forest shadow-soft">
              <Database className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">MongoDB Atlas</p>
              <p className="text-xs text-muted">Managed through Mongoose</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
            <span className={`h-2.5 w-2.5 rounded-full ${dotClassName}`} aria-hidden />
            {databaseLabel}
          </span>
        </div>
      </div>

      {isOnline && !isConnected && (
        <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-orange-soft px-4 py-3 text-sm text-ink">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
          <p>
            API is online. Add your MongoDB Atlas URI to{" "}
            <code className="rounded-md bg-white/70 px-1.5 py-0.5 font-mono text-xs text-forest">
              GreenBasket-server/.env
            </code>{" "}
            and restart to finish the database check.
          </p>
        </div>
      )}

      {isConnected && (
        <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-fresh-soft px-4 py-3 text-sm text-forest">
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-fresh" aria-hidden />
          <p>API and MongoDB Atlas are connected. The foundation is ready.</p>
        </div>
      )}

      {apiState === "offline" && (
        <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-coral-soft px-4 py-3 text-sm text-ink">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-coral" aria-hidden />
          <p>
            API is not reachable. Start the backend with{" "}
            <code className="rounded-md bg-white/70 px-1.5 py-0.5 font-mono text-xs text-forest">
              npm run dev
            </code>{" "}
            in <strong>GreenBasket-server</strong>.
          </p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          {checkedAt ? `Last checked at ${checkedAt}` : "Checking local services…"}
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest/30 hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden
          />
          Refresh
        </button>
      </div>
    </div>
  );
}
