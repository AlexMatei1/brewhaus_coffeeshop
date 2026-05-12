# 01 · Executive Summary

**Project:** Brewhaus — Specialty Coffee Marketplace  
**Owner:** Ice Legends Enterprises  
**Domain:** brewhaus.icelegends.cloud  
**Stack:** Next.js 15 · Docker · Cloudflare Tunnel · PostgreSQL + pgvector · Claude AI

---

## What Is Brewhaus

Brewhaus is a premium, fully interactive specialty coffee marketplace targeting
Romanian home coffee enthusiasts. It is designed to stand apart from every
existing competitor through three core differentiators:

1. **AI-powered discovery** — A 5-question adaptive quiz powered by Claude Haiku
   builds a taste profile vector, which is matched against the product catalog
   using cosine similarity search via pgvector.

2. **Gamification** — A Brew XP system with 5 levels (Bronze → Black),
   9 badge types, and exclusive tier-based reward unlocks drives retention
   without discounts.

3. **Ice Cave aesthetic** — A completely unique dark navy and glacial blue design
   language, with stalactite motifs, crystalline card borders, and Orbitron
   typography — unlike any coffee or e-commerce site in Romania.

---

## Business Goals

| Goal                            | Target              | Measure                     |
|---------------------------------|---------------------|-----------------------------|
| Launch MVP                      | Q3 2026             | Site live on icelegends.cloud |
| Monthly Active Users            | 1,000 by month 3    | Analytics                   |
| Subscription conversion         | 8% of visitors      | Stripe dashboard            |
| AI quiz completion rate         | > 60%               | Event tracking              |
| Average order value             | RON 140+            | Order analytics             |
| Page load (LCP)                 | < 200ms             | Core Web Vitals             |
| Uptime                          | 99.9%               | Cloudflare Health Checks    |

---

## Platform Scope — 7 Pages

| Page              | Route          | Key Feature                         |
|-------------------|----------------|-------------------------------------|
| Homepage          | `/`            | Hero + AI quiz widget + products    |
| Shop              | `/shop`        | Full catalog, filters, search       |
| Product Detail    | `/shop/[slug]` | 3D viewer, specs, brew guide        |
| AI Recommender    | `/quiz`        | 5-question Claude-powered quiz      |
| Origins Map       | `/origins`     | Interactive SVG world map           |
| Brew Guides       | `/guides`      | 6 guides, XP rewards on completion  |
| User Profile      | `/profile`     | XP dashboard, orders, badges        |

---

## Technology Decisions

### Why Docker + Cloudflare Tunnel?

The project runs fully containerised with no exposed server ports. All traffic
enters via a Cloudflare outbound QUIC tunnel. This means:

- No public IP required
- No port forwarding on the router
- DDoS protection via Cloudflare edge built in
- TLS 1.3 enforced automatically
- Works on any server (VPS, home lab, office machine)

### Why PostgreSQL + pgvector?

Storing taste profile embeddings and product embeddings in the same database as
the product catalog eliminates the need for a separate vector database service.
pgvector's `<=>` cosine distance operator handles similarity search with
millisecond latency at our scale.

### Why Claude (Haiku + Sonnet)?

- **Haiku** for the quiz: low latency, low cost, structured JSON output
- **Sonnet** for brew guide generation: richer language, better recipe quality

---

## Key Performance Requirements

```
Page Load (LCP):          < 200ms
API Response (p95):       < 500ms
AI Quiz Response:         < 2 seconds
Vector Search:            < 50ms
Concurrent Users:         50,000 peak
Database Connections:     100 pooled via PgBouncer
Cache Hit Rate Target:    > 80% on product catalog
Uptime SLA:               99.9% (< 8.7 hours downtime/year)
```

---

## Team

| Role                | Responsible            |
|---------------------|------------------------|
| Architecture        | Ice Legends Enterprises |
| Frontend            | Ice Legends Enterprises |
| Backend + API       | Ice Legends Enterprises |
| AI Integration      | Ice Legends Enterprises |
| DevOps / Docker     | Ice Legends Enterprises |
| Design System       | Ice Legends Enterprises |

---

*Next: [02 — System Architecture →](02-system-architecture.md)*
