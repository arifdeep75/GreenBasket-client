"use client";

import { useState } from "react";
import { KeyRound, ShieldPlus, UserRound } from "lucide-react";
import { toast } from "sonner";

type ManagerCredentials = {
  name: string;
  email: string;
  storeName: string;
  temporaryPassword: string;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  data?: ManagerCredentials;
};

export function ManagerProvisioner({ onCreated }: { onCreated?: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [credentials, setCredentials] = useState<ManagerCredentials | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function createManager(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setCredentials(null);

    try {
      const response = await fetch("/api/admin/managers", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, storeName, storeAddress }),
      });

      const payload = (await response.json()) as ApiResponse;
      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message || "The manager account could not be created.");
      }

      setCredentials(payload.data);
      setName("");
      setEmail("");
      setStoreName("");
      setStoreAddress("");
      toast.success("Manager account created. Save the temporary password now.");
      onCreated?.();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "The manager account could not be created. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
      <div className="flex items-start gap-4 border-b border-line/70 bg-orange-soft/60 px-5 py-5 sm:px-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange text-forest-deep">
          <ShieldPlus className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
            Create a store manager account
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Admin-issued login credentials keep manager access under platform control.
          </p>
        </div>
      </div>

      <form onSubmit={createManager} className="grid gap-4 p-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1fr_1fr_1fr_1.5fr_auto] lg:items-end">
        <label className="block text-sm font-semibold text-forest">
          Manager name
          <span className="relative mt-2 block">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              placeholder="Full name"
              className="h-11 w-full rounded-xl border border-line bg-cream/60 pl-10 pr-3 text-sm font-normal text-forest outline-none transition focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            />
          </span>
        </label>

        <label className="block text-sm font-semibold text-forest">
          Login email
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="manager@example.com"
            className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal text-forest outline-none transition focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
          />
        </label>

        <label className="block text-sm font-semibold text-forest">
          Store name
          <input
            required
            minLength={2}
            maxLength={100}
            value={storeName}
            onChange={(event) => setStoreName(event.target.value)}
            placeholder="Green Valley Grocers"
            className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal text-forest outline-none transition focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
          />
        </label>

        <label className="block text-sm font-semibold text-forest">
          Store address
          <input
            required
            minLength={4}
            maxLength={200}
            value={storeAddress}
            onChange={(event) => setStoreAddress(event.target.value)}
            placeholder="Market and street address"
            className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal text-forest outline-none transition focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep disabled:cursor-wait disabled:opacity-60"
        >
          <ShieldPlus className="h-4 w-4" aria-hidden />
          {submitting ? "Creating…" : "Create account"}
        </button>
      </form>

      {credentials ? (
        <div
          role="status"
          className="mx-5 mb-5 rounded-2xl border border-fresh/40 bg-fresh-soft/50 p-4 sm:mx-6 sm:mb-6"
        >
          <p className="font-display text-sm font-bold text-forest">
            Account created — share these credentials securely
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            The generated password is shown only in this message. Copy it for the manager before leaving this page.
          </p>
          <p className="mt-2 text-xs font-semibold text-forest">Manager: {credentials.name}</p>
          <p className="mt-2 text-xs font-semibold text-forest">Assigned store: {credentials.storeName}</p>
          <div className="mt-3 grid gap-2 rounded-xl bg-white p-3 text-sm sm:grid-cols-2">
            <p><span className="font-semibold text-muted">Login ID:</span> <span className="select-all font-semibold text-forest">{credentials.email}</span></p>
            <p className="flex items-center gap-1.5"><KeyRound className="h-4 w-4 shrink-0 text-orange" aria-hidden /><span className="font-semibold text-muted">Temporary password:</span> <span className="select-all break-all font-semibold text-forest">{credentials.temporaryPassword}</span></p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
