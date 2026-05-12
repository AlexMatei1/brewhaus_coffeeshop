# Data Flow Reference

## Authentication Flow

```
1. User clicks "Sign in with Google"
2. NextAuth redirects to Google OAuth
3. Google returns code to /api/auth/callback/google
4. NextAuth exchanges code for access token
5. NextAuth creates/updates User + Account in PostgreSQL
6. NextAuth issues JWT (signed with NEXTAUTH_SECRET)
7. JWT stored in __Secure-next-auth.session-token cookie (HttpOnly)
8. Every tRPC call reads JWT from cookie via auth()
9. JWT verified server-side on each request (no DB lookup)
```

## Order Flow

```
1. User adds items to cart (Zustand local state, persisted to localStorage)
2. User navigates to /cart
3. User clicks "Checkout"
4. Frontend calls orders.create tRPC procedure
5. Server:
   a. Validates session (must be logged in)
   b. Validates product availability in DB
   c. Creates Stripe Payment Intent
   d. Creates pending Order record in DB
   e. Returns { clientSecret, orderId }
6. Frontend initialises Stripe Payment Element with clientSecret
7. User enters card (Stripe.js handles — card never touches server)
8. Stripe charges card, fires checkout.session.completed webhook
9. Webhook handler:
   a. Verifies Stripe signature
   b. Updates Order status → PROCESSING
   c. Awards XP via awardXP()
   d. Dispatches email via BullMQ
10. User redirected to /order-confirmation
```

## Subscription Flow

```
1. User selects plan on /subscribe
2. Frontend calls subscriptions.create tRPC procedure
3. Server:
   a. Creates (or retrieves) Stripe Customer
   b. Creates Stripe Checkout Session (mode: "subscription")
   c. Attaches userId to session metadata
   d. Returns Stripe Checkout URL
4. User redirected to Stripe Checkout
5. User completes payment on Stripe
6. Stripe fires customer.subscription.created webhook
7. Webhook handler:
   a. Creates Subscription record in DB
   b. Awards subscription XP bonus
   c. Dispatches welcome email
8. User redirected to /profile
```

## BullMQ Job Queues

```
Queue: "email"
  - Dispatch: after order confirmation, subscription, level-up
  - Worker: Resend API call
  - Retry: 3 times, exponential backoff

Queue: "xp"  
  - Dispatch: on any XP event (purchase, review, etc.)
  - Worker: logging, notification triggers
  - Retry: 2 times

Queue: "embedding-refresh" (scheduled)
  - Runs: every Sunday at 2am (cron: "0 2 * * 0")
  - Worker: re-embeds taste profiles for active users
  - Incorporates: new purchases, reviews, ratings

Queue: "subscription-delivery" (scheduled)
  - Triggers: invoice.paid webhook (monthly)
  - Worker: creates delivery record, notifies fulfilment team
```
