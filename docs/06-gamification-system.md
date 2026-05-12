# 06 · Gamification System

## Overview

The Brew XP system is a loyalty and engagement mechanism that rewards every
meaningful interaction — purchases, reviews, quiz completion, guide reading,
and referrals — with experience points that unlock levels and exclusive perks.

---

## XP Events

| Trigger                      | XP Award       | Condition                            |
|------------------------------|----------------|--------------------------------------|
| Complete AI quiz             | +50 XP         | On quiz.submit success               |
| First purchase               | +100 XP        | order_count transitions 0 → 1        |
| Any subsequent purchase      | +30 XP         | Per order, not per item              |
| Subscription renewal         | +250 XP        | On invoice.paid webhook              |
| Leave a review               | +30 XP         | Min 50 chars, once per product       |
| Refer a friend               | +200 XP        | On referee's first completed order   |
| Read a brew guide            | +40 XP         | Once per guide                       |
| Complete profile             | +50 XP         | Name + preferences filled            |
| Share brew photo             | +40 XP         | Via tracked UTM link                 |
| Rate a product               | +10 XP         | 1–5 stars, once per product          |

---

## Level Tiers

| Level    | XP Required | Perks                                                    |
|----------|-------------|----------------------------------------------------------|
| Bronze   | 0           | Base XP rewards, welcome pack                            |
| Silver   | 500         | Free brew guide PDF download                             |
| Gold     | 1,000       | 5% discount on all orders, priority drop access          |
| Platinum | 1,800       | 10% discount, rare lot access, private cupping events    |
| Black    | 3,000       | 15% discount, direct sourcing access, farm communications|

---

## Badges

| Badge Name        | Icon | Trigger                                    | XP Gate |
|-------------------|------|--------------------------------------------|---------|
| First Brew        | ☕   | First order completed                      | 0       |
| Origin Explorer   | 🌍   | Ordered from 3 different origin countries  | 100     |
| Subscriber        | 🔄   | Active subscription created                | 0       |
| Reviewer          | ⭐   | First review submitted                     | 0       |
| Referrer          | 👥   | First successful referral                  | 0       |
| Cupping Pro       | 🏆   | Read 3+ brew guides                        | 500     |
| Gear Head         | ⚙️   | Purchased equipment category product       | 0       |
| Roast Master      | 🔥   | Ordered all 5 roast levels                 | 800     |
| Platinum Brewer   | 💎   | Reached Platinum level                     | 1,800   |

---

## Level Calculation

```typescript
export function calculateLevel(xp: number): UserLevel {
  if (xp >= 3000) return "BLACK";
  if (xp >= 1800) return "PLATINUM";
  if (xp >= 1000) return "GOLD";
  if (xp >= 500)  return "SILVER";
  return "BRONZE";
}
```

---

## XP Award Flow

```
Event occurs (e.g. order confirmed)
       ↓
awardXP(userId, amount, reason) called
       ↓
Prisma transaction:
  1. UPDATE users SET xp = xp + amount, level = newLevel
  2. INSERT INTO xp_events (userId, amount, reason)
       ↓
checkBadges(userId, newXp)
  → Query badges WHERE xp_required <= newXp
  → INSERT new UserBadge records (skip duplicates)
       ↓
Return { newXp, newLevel, leveledUp }
       ↓
If leveledUp → send email notification (BullMQ email queue)
```

---

## Frontend Integration

The XP state is shared globally via Zustand:

```typescript
// useXPStore.ts
interface XPStore {
  xp:        number
  level:     UserLevel
  badges:    UserBadge[]
  awardXP:   (amount: number, reason: string) => void
  showToast: (msg: string) => void
}
```

Every purchase, quiz completion, and interaction triggers an optimistic XP
update on the client, with server confirmation via tRPC mutation response.

---

## Subscription XP Multipliers

| Plan        | XP Multiplier | Monthly Bonus |
|-------------|---------------|---------------|
| None        | 1.0×          | —             |
| Starter     | 1.0×          | +100 XP       |
| Connoisseur | 2.0× (on purchases) | +250 XP |
| Collective  | 3.0× (on purchases) | +500 XP |

---

*Next: [07 — Subscription System →](07-subscription-system.md)*
