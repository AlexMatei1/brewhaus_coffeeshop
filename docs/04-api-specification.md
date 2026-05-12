# 04 · API Specification

**API Layer:** tRPC v11 (primary) + Next.js Route Handlers (webhooks, health)  
**Validation:** Zod schemas on every input  
**Auth:** NextAuth v5 JWT sessions  
**Rate Limiting:** 100 req/min per IP via Redis sliding window

---

## tRPC Router Structure

```
appRouter
├── products
│   ├── list          (public)   — paginated product catalog
│   ├── bySlug        (public)   — single product with reviews
│   ├── recommendations (auth)  — AI-matched products for user
│   └── featured      (public)   — homepage featured products
│
├── quiz
│   ├── getQuestions  (auth)    — return quiz questions array
│   └── submit        (auth)    — process answers → taste profile → XP
│
├── cart
│   ├── get           (public)  — session-based cart
│   ├── addItem       (public)  — add product to cart
│   ├── removeItem    (public)  — remove from cart
│   └── clear         (public)  — empty cart
│
├── orders
│   ├── create        (auth)    — create order + Stripe payment intent
│   ├── list          (auth)    — user order history
│   └── byId          (auth)    — single order detail
│
├── subscriptions
│   ├── getPlans      (public)  — return plan config
│   ├── create        (auth)    — create Stripe subscription
│   └── cancel        (auth)    — cancel at period end
│
├── profile
│   ├── get           (auth)    — full profile with XP, badges, stats
│   ├── update        (auth)    — update name, preferences
│   └── xpHistory     (auth)    — paginated XP event log
│
├── reviews
│   ├── create        (auth)    — submit review → award XP
│   └── byProduct     (public)  — all reviews for a product
│
└── guides
    ├── list          (public)  — all brew guides
    ├── bySlug        (public)  — single guide content
    └── markRead      (auth)    — award XP for reading guide
```

---

## tRPC Procedure Reference

### products.list

```typescript
Input: {
  category?:  "BEANS" | "EQUIPMENT" | "ACCESSORIES"
  featured?:  boolean
  search?:    string          // full-text search
  limit?:     number          // default 20, max 50
  cursor?:    string          // for pagination
}

Output: {
  items: ProductWithReviews[]
  nextCursor?: string
}
```

### products.recommendations

```typescript
// Requires authenticated session
Input: {
  limit?: number   // default 6, max 10
}

Output: Product[]  // AI-matched, re-ranked by Claude Sonnet
```

### quiz.submit

```typescript
// Requires authenticated session
Input: {
  answers: Array<{
    questionIndex: number
    question:      string
    answer:        string
  }>
}

Output: {
  profile:    TasteProfile    // Claude Haiku output
  xpAwarded:  number          // always 50
  newXp:      number
  newLevel:   UserLevel
  leveledUp:  boolean
}
```

### orders.create

```typescript
// Requires authenticated session
Input: {
  items: Array<{
    productId: string
    quantity:  number
  }>
}

Output: {
  orderId:        string
  clientSecret:   string   // Stripe Payment Intent client secret
  total:          number
  xpWillEarn:     number
}
```

---

## REST Route Handlers

### GET /api/health

Returns service health status for Docker healthcheck.

```json
{
  "status": "healthy",
  "timestamp": "2026-05-11T10:00:00.000Z",
  "services": {
    "database": "ok",
    "redis": "ok"
  }
}
```

### POST /api/webhooks/stripe

Receives and verifies Stripe webhook events. Handles:

| Event                              | Action                              |
|------------------------------------|-------------------------------------|
| `checkout.session.completed`       | Create order, award XP              |
| `customer.subscription.created`    | Upsert subscription record          |
| `customer.subscription.updated`    | Update subscription status          |
| `customer.subscription.deleted`    | Mark subscription cancelled         |
| `invoice.paid`                     | Award subscription renewal XP       |
| `invoice.payment_failed`           | Update status to PAST_DUE           |

```
Headers required:
  stripe-signature: <webhook-signature>

Verification:
  stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET)
```

### POST /api/trpc/[...trpc]

Main tRPC endpoint. Handles all tRPC procedure calls.

### GET /api/auth/[...nextauth]  
### POST /api/auth/[...nextauth]

NextAuth.js authentication routes (Google OAuth, magic link).

---

## Error Handling

All tRPC procedures return structured errors:

```typescript
{
  code:    "NOT_FOUND" | "UNAUTHORIZED" | "FORBIDDEN" | 
           "BAD_REQUEST" | "INTERNAL_SERVER_ERROR" | "TOO_MANY_REQUESTS"
  message: string
  data?: {
    zodError?: ZodFlattenedError   // validation errors
  }
}
```

---

## Rate Limiting

```
Global:     100 requests / minute / IP
AI routes:  10  requests / minute / user session
Auth:       20  requests / minute / IP
Webhooks:   exempt (verified via Stripe signature)
```

---

*Next: [05 — AI Engine →](05-ai-engine.md)*
