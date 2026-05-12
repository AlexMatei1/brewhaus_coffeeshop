# 10 · Testing Strategy

## Coverage Targets

| Layer          | Tool           | Target Coverage |
|----------------|----------------|-----------------|
| Unit (lib/)    | Vitest         | > 80%           |
| Integration    | Vitest         | > 60%           |
| E2E            | Playwright     | Critical paths  |
| API (tRPC)     | Vitest + MSW   | > 70%           |
| Performance    | Lighthouse CI  | LCP < 200ms     |

---

## Test Structure

```
__tests__/
├── unit/
│   ├── xp.test.ts              — XP calculation, level logic
│   ├── quiz.test.ts            — Quiz processing, profile building
│   ├── recommendations.test.ts — Vector search, re-ranking
│   └── stripe.test.ts          — Subscription plan config
│
├── integration/
│   ├── products.router.test.ts — tRPC products router
│   ├── quiz.router.test.ts     — tRPC quiz router
│   └── webhooks.test.ts        — Stripe webhook handling
│
└── e2e/
    ├── homepage.spec.ts        — Hero, products, AI widget
    ├── quiz.spec.ts            — Full quiz flow, XP award
    ├── shop.spec.ts            — Browse, filter, add to cart
    ├── checkout.spec.ts        — Cart → Stripe checkout
    └── profile.spec.ts        — XP dashboard, badges
```

---

## Critical E2E Paths

```
1. QUIZ FLOW
   / → click "Start Quiz" → complete 5 questions
   → see recommendations → add to cart → see XP toast

2. PURCHASE FLOW
   /shop → click product → add to bag
   → cart sidebar → checkout → Stripe test card
   → order confirmation → XP awarded

3. SUBSCRIPTION FLOW
   /subscribe → click Connoisseur → Stripe checkout
   → return to profile → subscription badge shown
   → XP bonus visible in history

4. AUTH FLOW
   → Google OAuth → redirect back to site
   → Profile page shows correct user data
```

---

## Running Tests

```bash
# Unit and integration
npm run test

# E2E (requires dev server running)
npm run test:e2e

# Coverage report
npm run test:coverage

# Type checking
npm run typecheck
```

---

## CI/CD Test Gates

```yaml
# On every PR:
1. npm run typecheck    — zero TypeScript errors
2. npm run lint         — zero ESLint errors
3. npm run test         — all unit/integration pass
4. npm run build        — successful Next.js build

# On merge to main:
5. docker compose build — successful image build
6. npm run test:e2e     — all critical paths pass
7. Lighthouse CI        — LCP < 200ms, score > 90
```

---

*End of documentation. See scripts/ for deployment automation.*
