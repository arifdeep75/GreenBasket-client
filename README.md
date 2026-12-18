# GreenBasket-client

Frontend for **GreenBasket — Smart Grocery Marketplace & Delivery System**.

GreenBasket connects customers with local grocery stores so they can browse products, manage a cart, place orders, pay securely, and track delivery. Store managers manage their own store's products, inventory, and orders, while administrators oversee the platform.

## Live Links

- Production: [https://green-basket-client.vercel.app](https://green-basket-client.vercel.app)
- Local: [http://localhost:3000](http://localhost:3000)
- API: [https://green-basket-server.vercel.app](https://green-basket-server.vercel.app)
- Server repository: [GreenBasket-server](https://github.com/arifdeep75/GreenBasket-server)

## Features

### Storefront and shopping

- Responsive home page with an auto-rotating hero carousel, live category showcase, featured products, special offers, and trust/CTA sections
- Shop page with search, category chips, offers-only toggle, store filter, min/max price range, and sorting
- Numbered pagination with Previous/Next controls and a "Page X of Y" indicator (12 products per page)
- Shop filters and page state are synced to the URL, so filtered views can be refreshed, shared, and navigated with browser back/forward
- Product detail pages with live pricing, discounts, stock status, quantity selection, and customer reviews
- Store directory backed by the live active-store API
- Wishlist support from product cards, with a dedicated wishlist page for signed-in customers
- Basket Buddy grocery assistant for shopping ideas and product recommendations (enabled when the server has Gemini configured)

### Cart, checkout, and orders

- Signed-in customers get a stock-aware cart persisted through the backend
- Guests see a cart icon with a `0` badge and a clear sign-in-required prompt; opening the cart redirects to login and returns to the cart afterward
- Checkout supports delivery details, coupon codes, Stripe card payment (when available on the API), and cash on delivery
- Mixed-store baskets are submitted as one checkout and split into store-specific orders by the backend
- Dedicated `/success`, `/fail`, `/cancel`, and `/checkout/result` pages for payment and order outcomes
- Order history with status filters, order details, and cancellation for eligible unpaid orders

### Accounts and dashboards

- Email/password registration and sign-in, plus optional Google sign-in when configured on the server
- Customer and store manager registration; managers provide their store name and address during sign-up
- Forgot-password and reset-password flows
- Role-based dashboards:
  - **Customer:** overview, orders, cart, spending insights, and profile
  - **Store manager:** overview, analytics, assigned-store product management with image upload, order management, and profile
  - **Admin:** overview, analytics, transactions, managers and stores, customers, catalog/categories, coupons, and profile

### Experience and accessibility

- Responsive header and mobile menu with clear role-based navigation
- Footer with a "Follow us on X" social link
- Accessible labels, keyboard-friendly controls, focus states, and reduced-motion support for animations
- Toast notifications for cart, wishlist, auth, and checkout feedback

## Tech Stack and Packages

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, `@tailwindcss/turbopack`
- **Authentication:** Better Auth client (`better-auth`)
- **Animation and icons:** `motion`, `lucide-react`
- **Notifications:** `sonner`
- **Fonts:** Plus Jakarta Sans and Inter via `next/font/google`
- **Tooling:** ESLint (`eslint-config-next`) and TypeScript (`tsc --noEmit`)

## Project Structure

```text
src/
  app/          App Router pages (home, shop, product details, stores, cart,
                checkout, wishlist, auth, dashboards, profile, payment result pages)
  components/   Header/footer, home sections, shop and cart UI, checkout, auth forms,
                role dashboards, providers, and the Basket Buddy assistant
  lib/          Auth helpers/types, Better Auth client, and product/store API helpers
```

## Getting Started

Requires Node.js 20+ and a running GreenBasket API (local or deployed).

```bash
npm install
# Optional: create .env.local to point at a different backend
# BACKEND_URL=http://localhost:5000
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start the API from the `GreenBasket-server` repository so `/api/*` requests can be proxied to it.

The client sends all API calls to the same origin under `/api/*`. `next.config.ts` rewrites those requests to `BACKEND_URL` (default `http://localhost:5000`), which keeps authentication cookies first-party and avoids CORS issues in the browser.

For a production deployment (for example on Vercel), set `BACKEND_URL` to the public API origin, such as `https://green-basket-server.vercel.app`. No API secrets belong in the client project.

## Environment Variables

Actual values are intentionally not included in this README. Configure them in `.env.local` locally or in your hosting provider's environment settings.

| Variable | Required | Purpose |
| --- | --- | --- |
| `BACKEND_URL` | No | Express API origin used by Next.js `/api/*` rewrites. Defaults to `http://localhost:5000`. |

Only `NEXT_PUBLIC_*` variables are exposed to the browser, and none are required by this client. Never put API keys, database URLs, auth secrets, or payment secrets in `NEXT_PUBLIC_*` variables or in this repository.

## Scripts

- `npm run dev` — start the Next.js development server
- `npm run build` — create a production build
- `npm start` — run the production build
- `npm run lint` — run ESLint
- `npm run typecheck` — run TypeScript checks without emitting files

## Related Repository

- Server: [GreenBasket-server](https://github.com/arifdeep75/GreenBasket-server)
