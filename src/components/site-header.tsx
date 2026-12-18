"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronDown,
  Home,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBasket,
  Store,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "./brand-logo";
import { authClient } from "@/lib/auth-client";
import { useCart } from "@/components/providers/cart-provider";
import {
  ROLE_LABELS,
  asRole,
  dashboardPath,
  getFirstName,
  getInitials,
} from "@/lib/auth";

const staticNav = [
  { label: "Home", href: "/", icon: Home },
  { label: "Shop", href: "/shop", icon: ShoppingBasket },
  { label: "Stores", href: "/stores", icon: Store },
];

const roleChipTone: Record<string, string> = {
  user: "bg-fresh-soft text-forest",
  manager: "bg-orange-soft text-forest",
  admin: "bg-coral-soft text-forest",
};

const roleIcon: Record<string, typeof Home> = {
  user: ShoppingBasket,
  manager: Store,
  admin: ShieldCheck,
};

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { data: session, isPending } = authClient.useSession();
  const { totalItems, hydrated } = useCart();
  // Menus remember which route they were opened on, so navigation closes them
  // automatically without a state-syncing effect.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const mobileOpen = mobilePath === pathname;
  const setMenuOpen = (open: boolean) => setMenuPath(open ? pathname : null);
  const setMobileOpen = (open: boolean) => setMobilePath(open ? pathname : null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuPath(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuPath(null);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const user = session?.user;
  const role = asRole(user?.role);
  const canShop = Boolean(user) && role === "user";
  const firstName = getFirstName(user?.name);
  const homePath = dashboardPath(role);
  const DashboardIcon = roleIcon[role];
  const cartCount = hydrated && canShop ? totalItems : 0;
  const showCartLink = !isPending && (!user || canShop);
  const isGuest = !user;

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    if (href === "/shop") return pathname === "/shop" || pathname.startsWith("/products/");
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleSignOut() {
    setMenuOpen(false);
    setMobileOpen(false);
    await authClient.signOut();
    toast.success("You have been signed out.");
    router.replace("/");
    router.refresh();
  }

  const desktopNav = (
    <>
      {staticNav.map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-fresh-soft text-forest"
                : "text-ink/75 hover:bg-fresh-soft hover:text-forest"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
      {user ? (
        <Link
          href={homePath}
          aria-current={isActive(homePath) ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            isActive(homePath)
              ? "bg-fresh-soft text-forest"
              : "text-ink/75 hover:bg-fresh-soft hover:text-forest"
          }`}
        >
          <DashboardIcon className="h-3.5 w-3.5" aria-hidden />
          Dashboard
        </Link>
      ) : null}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-white/90 shadow-[0_8px_24px_-22px_rgba(20,90,60,0.6)] backdrop-blur-xl after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-gradient-to-r after:from-fresh/70 after:via-orange/80 after:to-coral/70">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8 lg:px-10">
        <BrandLogo />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {desktopNav}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {showCartLink ? (
            <Link
              href="/cart"
              aria-label={
                canShop
                  ? `Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
                  : "Open cart — sign in required to add groceries"
              }
              title={canShop ? "Open cart" : "Sign in to use your cart"}
              className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-line bg-white text-forest shadow-soft transition-colors hover:border-forest/25 hover:bg-fresh-soft sm:h-11 sm:w-11"
            >
              <ShoppingBasket className="h-5 w-5" aria-hidden />
              {canShop ? (
                cartCount > 0 ? (
                  <span
                    aria-hidden
                    className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-[0.65rem] font-extrabold text-forest-deep shadow-soft"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                ) : null
              ) : (
                <span
                  aria-hidden
                  className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cream-deep px-1 text-[0.65rem] font-extrabold text-forest shadow-soft"
                >
                  0
                </span>
              )}
            </Link>
          ) : null}

          <div className="hidden items-center gap-2.5 lg:flex">
            {isPending ? (
              <span
                aria-hidden
                className="h-10 w-40 animate-pulse rounded-full bg-cream-deep"
              />
            ) : user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-forest shadow-soft transition-colors hover:border-forest/25"
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt=""
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-bold text-cream">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <span className="max-w-28 truncate">{firstName}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>

                <AnimatePresence>
                  {menuOpen ? (
                    <motion.div
                      role="menu"
                      initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 top-full z-50 mt-2 w-72 origin-top-right rounded-3xl border border-line bg-white p-2 shadow-card"
                    >
                      <div className="flex items-center gap-3 rounded-2xl bg-cream px-3 py-3">
                        {user.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.image}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-sm font-bold text-cream">
                            {getInitials(user.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-forest">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted">{user.email}</p>
                          <span
                            className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.12em] ${
                              roleChipTone[role]
                            }`}
                          >
                            {ROLE_LABELS[role]}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 space-y-0.5">
                        <Link
                          href={homePath}
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-fresh-soft hover:text-forest"
                        >
                          <LayoutDashboard className="h-4 w-4" aria-hidden />
                          Go to dashboard
                        </Link>
                        <Link
                          href="/profile"
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-fresh-soft hover:text-forest"
                        >
                          <UserRound className="h-4 w-4" aria-hidden />
                          Edit profile
                        </Link>
                        {canShop ? (
                          <>
                            <Link
                              href="/cart"
                              role="menuitem"
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-fresh-soft hover:text-forest"
                            >
                              <ShoppingBasket className="h-4 w-4" aria-hidden />
                              My cart
                              {cartCount > 0 ? (
                                <span className="ml-auto rounded-full bg-orange-soft px-2 py-0.5 text-[0.65rem] font-bold text-forest">
                                  {cartCount}
                                </span>
                              ) : null}
                            </Link>
                            <Link
                              href="/wishlist"
                              role="menuitem"
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-fresh-soft hover:text-forest"
                            >
                              <Heart className="h-4 w-4" aria-hidden />
                              My wishlist
                            </Link>
                          </>
                        ) : null}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-coral transition-colors hover:bg-coral-soft"
                        >
                          <LogOut className="h-4 w-4" aria-hidden />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-fresh-soft"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream shadow-soft transition-colors hover:bg-forest-deep"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-line bg-white text-forest transition-colors hover:bg-fresh-soft sm:h-11 sm:w-11 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Menu className="h-5 w-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-navigation"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="absolute inset-x-0 top-full max-h-[calc(100vh-4.5rem)] overflow-y-auto border-b border-line bg-cream shadow-card lg:hidden"
          >
            <div className="px-5 pb-6 pt-2 sm:px-8">
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {staticNav.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                        active
                          ? "bg-fresh-soft text-forest"
                          : "text-forest hover:bg-fresh-soft"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden />
                      {link.label}
                    </Link>
                  );
                })}
                {user ? (
                  <>
                    <Link
                      href={homePath}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                        isActive(homePath)
                          ? "bg-fresh-soft text-forest"
                          : "text-forest hover:bg-fresh-soft"
                      }`}
                    >
                      <DashboardIcon className="h-4.5 w-4.5" aria-hidden />
                      Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                        isActive("/profile")
                          ? "bg-fresh-soft text-forest"
                          : "text-forest hover:bg-fresh-soft"
                      }`}
                    >
                      <UserRound className="h-4.5 w-4.5" aria-hidden />
                      Edit profile
                    </Link>
                  </>
                ) : null}
                {canShop ? (
                  <Link
                    href="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-base font-semibold text-forest transition-colors hover:bg-fresh-soft"
                  >
                    <ShoppingBasket className="h-4.5 w-4.5" aria-hidden />
                    My cart
                    {cartCount > 0 ? (
                      <span className="ml-auto rounded-full bg-orange px-2.5 py-0.5 text-xs font-extrabold text-forest-deep">
                        {cartCount}
                      </span>
                    ) : null}
                  </Link>
                ) : isGuest && !isPending ? (
                  <Link
                    href="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-base font-semibold text-forest transition-colors hover:bg-fresh-soft"
                  >
                    <ShoppingBasket className="h-4.5 w-4.5" aria-hidden />
                    My cart
                    <span className="ml-auto rounded-full bg-cream-deep px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-forest">
                      Sign in
                    </span>
                  </Link>
                ) : null}
              </nav>

              <div className="mt-4 border-t border-line pt-4">
                {isPending ? (
                  <span
                    aria-hidden
                    className="block h-11 w-full animate-pulse rounded-full bg-cream-deep"
                  />
                ) : user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-sm font-bold text-cream">
                          {getInitials(user.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-forest">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                      <span
                        className={`ml-auto shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] ${
                          roleChipTone[role]
                        }`}
                      >
                        {ROLE_LABELS[role]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-coral/30 bg-coral-soft px-5 py-3 text-sm font-semibold text-coral"
                    >
                      <LogOut className="h-4 w-4" aria-hidden />
                      Sign out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-forest/15 bg-white px-5 py-3 text-sm font-semibold text-forest"
                    >
                      <LogIn className="h-4 w-4" aria-hidden />
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-cream"
                    >
                      <UserPlus className="h-4 w-4" aria-hidden />
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
