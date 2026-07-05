# Fauction — a fake-money auction MVP

A play-money auction house for validating one question: **would people actually
use this?** Every account opens with $10,000 in fake balance. List things,
bid on things, watch a timer hit zero, and see the balance move. No real
payments exist anywhere in this codebase.

## Stack

| Layer      | Choice                                  |
|------------|------------------------------------------|
| Framework  | Next.js 15 (App Router, Server Actions)   |
| UI         | React 18, Tailwind CSS, hand-rolled shadcn-style primitives, Framer-Motion-ready |
| Auth       | Clerk                                     |
| Database   | Postgres via Neon + Prisma ORM             |
| Image host | Vercel Blob                                |
| Scheduling | Vercel Cron (closes expired auctions)      |
| Hosting    | Vercel (single deploy, no separate backend) |

## Folder structure

```
prisma/
  schema.prisma        # User, Auction, Bid, Category, Image, Notification
  seed.ts              # 8 demo listings across 5 demo sellers
src/
  middleware.ts         # Clerk route protection
  app/
    layout.tsx           # Root layout, fonts, ClerkProvider, Navbar
    page.tsx             # Home: hero, bid ticker, category pills, rails
    auctions/
      page.tsx            # Search + filter grid
      new/page.tsx         # Create-listing form
      [id]/page.tsx        # Auction detail: gallery, bid form, history
    dashboard/page.tsx    # Balance, won/created/bidding-on, notifications
    profile/[username]/page.tsx
    admin/page.tsx        # Remove listings, ban/unban users
    sign-in/, sign-up/    # Clerk hosted UI
    api/
      auctions/route.ts               # GET search, POST create (JSON)
      auctions/[id]/bid/route.ts      # POST place a bid
      upload/route.ts                 # POST image to Vercel Blob
      cron/end-auctions/route.ts      # Called by Vercel Cron
      webhooks/clerk/route.ts         # Syncs Clerk users -> Postgres
  components/            # AuctionCard, BidForm, CountdownTimer, BidTicker...
  lib/
    actions/              # Server actions: auction, bid, user/admin
    auth.ts                # Clerk -> Postgres user bridge
    close-expired-auctions.ts
    prisma.ts, utils.ts
```

## How the fake-money system works

- Every user gets `STARTING_BALANCE` (default **$10,000**) the moment their
  row is created — either by the Clerk webhook (`user.created`) or, as a
  fallback for local dev, the first time `getCurrentDbUser()` runs and finds
  no matching row.
- Placing a bid runs inside a Prisma transaction (`lib/actions/bid.actions.ts`)
  that re-checks the current highest bid and the bidder's balance at commit
  time, so two people bidding in the same instant can't both "win" the check.
- When an auction's `endsAt` passes, `lib/close-expired-auctions.ts` finds the
  highest bid, marks the auction `SOLD`, decrements the winner's balance,
  increments the seller's balance, and writes `WON` / `SOLD` notifications —
  all in one transaction per auction. Auctions with zero bids become
  `EXPIRED` instead.
- This function is invoked by `GET /api/cron/end-auctions`, which Vercel Cron
  calls on the schedule in `vercel.json`, authenticated with `CRON_SECRET`.

## Setup

### 1. Install

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill in:

- **`DATABASE_URL` / `DIRECT_URL`** — from your [Neon](https://neon.tech)
  project (pooled + direct connection strings).
- **Clerk keys** — from [dashboard.clerk.com](https://dashboard.clerk.com) →
  API Keys. Also add a Webhook (Dashboard → Webhooks) pointing at
  `https://<your-domain>/api/webhooks/clerk`, subscribed to
  `user.created`, `user.updated`, `user.deleted`, and copy its signing
  secret into `CLERK_WEBHOOK_SECRET`.
- **`BLOB_READ_WRITE_TOKEN`** — appears automatically once you add the
  **Blob** storage integration to your Vercel project (Storage tab →
  Create Database → Blob). Pull it locally with `vercel env pull`.
- **`CRON_SECRET`** — any random string; Vercel automatically injects this
  as a bearer token when it calls your cron routes if you set the same
  value in your Vercel project's environment variables.

### 3. Database

```bash
npx prisma migrate deploy   # or: npx prisma db push (for a quick first pass)
npm run db:seed             # loads 8 demo auctions across 5 demo sellers
```

### 4. Run locally

```bash
npm run dev
```

Sign up through Clerk, then check that your user row appeared:
`npx prisma studio`.

### 5. Make yourself an admin

There's no UI for this on purpose — flip it directly in the database once
you know your username:

```sql
update "User" set "isAdmin" = true where username = 'your_username';
```

## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel.
2. Add every variable from `.env.example` to the Vercel project's
   Environment Variables (Production + Preview).
3. Add the **Blob** storage integration from the Storage tab.
4. Deploy. `postinstall` runs `prisma generate` automatically; the `build`
   script also regenerates the client before `next build`.
5. After the first deploy, run migrations against the production database
   (from your machine, with `DATABASE_URL` pointed at production):
   ```bash
   npx prisma migrate deploy
   npm run db:seed   # optional, for demo data
   ```
6. Confirm `vercel.json`'s cron entry shows up under Project → Cron Jobs.
   **Note:** per-minute cron schedules require a Vercel Pro plan; on the
   Hobby plan, Vercel restricts cron jobs to once per day, so change the
   schedule (e.g. `"0 * * * *"` for hourly) if you're on Hobby — auctions
   will still close correctly, just on that cadence instead of every minute.

## What's deliberately not built

Per the brief, this MVP skips: real payments, shipping, buyer/seller
messaging, escrow, Stripe/PayPal, invoices, and wallet top-ups. The only
currency is the fake balance every account starts with.
