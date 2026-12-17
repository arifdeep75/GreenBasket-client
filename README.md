# GreenBasket-client

Frontend for **GreenBasket — Smart Grocery Marketplace & Delivery System**.

GreenBasket connects customers with local grocery stores so they can browse products, manage a cart, place orders, pay securely, and track delivery. Store Managers manage their own store's products, inventory, and orders, while Admins oversee the platform.

## Live Site

- Local: [http://localhost:3000](http://localhost:3000)
- Production: [https://green-basket-client.vercel.app](https://green-basket-client.vercel.app)

## Current Status

- Branded Next.js 16 App Router foundation with TypeScript and Tailwind CSS v4
- GreenBasket colour tokens, Plus Jakarta Sans + Inter typography, and Motion animations
- Same-origin `/api/*` rewrite to the Express backend (first-party cookies, deployment-friendly)
- Live system-status card that reads the real backend health endpoint
- Public registration supports customer and store manager accounts; administrators can also provision manager credentials from the admin dashboard
- Admins can view store manager accounts and activate or deactivate their protected API access
- Admins can search customer accounts, filter by status, and activate or deactivate access
- Admins can edit and activate/deactivate stores, and add, rename, or deactivate live product categories
- The home page category showcase reads the same live category list used by the shop and manager product form
- Admin, manager, and customer dashboard overviews load their account, store, inventory, and order totals from protected API endpoints
- Admins can browse paginated payment transactions with customer, order, amount, and payment-status filtering
- Store managers can add, edit, and remove products only in their assigned store, with uploaded images stored by the backend
- Store managers can review paginated store orders and advance valid order statuses from the dashboard
- Customers can check out with a delivery address using Stripe or cash on delivery, and view webhook-verified payment status
- Mixed-store baskets are submitted as one payment and split into store-specific orders
- Customers can review and cancel eligible orders, and view recent order status and history
- Basket Buddy answers grocery questions and recommends available catalogue products through the Gemini API

## Tech Stack & Packages

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, `@tailwindcss/turbopack`
- **Animation & icons:** `motion`, `lucide-react`
- **Fonts:** Plus Jakarta Sans + Inter via `next/font/google`
- **Tooling:** ESLint (`eslint-config-next`)

## Getting Started

```bash
npm install
# Optionally create .env.local to override BACKEND_URL
npm run dev
```

Frontend runs at `http://localhost:3000`. Start the API from `GreenBasket-server` so `/api/health` can respond.

### Environment Variables

| Variable | Purpose |
| --- | --- |
| `BACKEND_URL` | Express API origin used by Next.js rewrites (default `http://localhost:5000`) |

Only `NEXT_PUBLIC_*` values reach the browser. Never place API secrets in this repository.

## Scripts

- `npm run dev` — start the Next.js development server
- `npm run build` — create a production build
- `npm start` — run the production build
- `npm run lint` — run ESLint
- `npm run typecheck` — run TypeScript checks

## Related Repository

- Server: [GreenBasket-server](https://github.com/arifdeep75/GreenBasket-server)
