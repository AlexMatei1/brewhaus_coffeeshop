# 02 · System Architecture

## Architecture Pattern

**Containerised monorepo** deployed via Docker Compose, exposed to the internet
exclusively through a Cloudflare Tunnel. Zero inbound ports open on the host.

---

## Layer Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  LAYER 1 — CLIENT                                               │
│  Next.js 15 App Router · React 19 · Three.js · Framer Motion   │
│  Ice Cave UI · Tailwind CSS v4 · PWA                            │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTPS (TLS 1.3)
┌───────────────────────────────▼─────────────────────────────────┐
│  LAYER 2 — CLOUDFLARE EDGE                                      │
│  DDoS Protection · CDN Cache · TLS Termination                  │
│  brewhaus.icelegends.cloud → Cloudflare Network                 │
└───────────────────────────────┬─────────────────────────────────┘
                                │ QUIC Tunnel (outbound only)
┌───────────────────────────────▼─────────────────────────────────┐
│  LAYER 3 — CLOUDFLARE TUNNEL                                    │
│  Container: cloudflared (cloudflare/cloudflared:latest)         │
│  Outbound QUIC connection — NO inbound ports on host            │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP (internal Docker network)
┌───────────────────────────────▼─────────────────────────────────┐
│  LAYER 4 — REVERSE PROXY                                        │
│  Container: nginx (nginx:1.25-alpine)                           │
│  Static asset serving · Gzip · Cache headers · WebSocket proxy  │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP (internal)
┌───────────────────────────────▼─────────────────────────────────┐
│  LAYER 5 — APPLICATION                                          │
│  Container: brewhaus-app (node:20-alpine)                       │
│  Next.js 15 · tRPC · NextAuth v5 · Prisma ORM · Stripe         │
└──────┬─────────────────┬──────────────────┬────────────────────┘
       │                 │                  │
┌──────▼──────┐  ┌───────▼───────┐  ┌──────▼──────────────┐
│  LAYER 6a   │  │   LAYER 6b    │  │   LAYER 6c          │
│  DATABASE   │  │    CACHE      │  │   WORKER            │
│  postgres   │  │    redis      │  │   worker            │
│  pgvector   │  │    BullMQ     │  │   BullMQ processor  │
│  pg16       │  │    7-alpine   │  │   Email, XP, Subs   │
└─────────────┘  └───────────────┘  └─────────────────────┘
```

---

## Docker Container Specifications

| Container         | Image                      | Internal Port | Purpose                     |
|-------------------|----------------------------|---------------|-----------------------------|
| `brewhaus-app`    | `node:20-alpine` (custom)  | 3000          | Next.js application         |
| `nginx`           | `nginx:1.25-alpine`        | 80            | Reverse proxy               |
| `cloudflared`     | `cloudflare/cloudflared`   | none          | CF Tunnel daemon            |
| `postgres`        | `pgvector/pgvector:pg16`   | 5432          | PostgreSQL + vector search  |
| `redis`           | `redis:7-alpine`           | 6379          | Cache + job queues          |
| `worker`          | `node:20-alpine` (custom)  | none          | Background job processor    |

**Critical:** No host port mappings. All containers communicate on the internal
`brewhaus-net` bridge network. The only external connectivity is the outbound
QUIC tunnel from the `cloudflared` container.

---

## Request Lifecycle

```
1. User navigates to https://brewhaus.icelegends.cloud
2. DNS resolves to Cloudflare's anycast network
3. Cloudflare checks cache → cache miss → forwards to tunnel
4. cloudflared container receives request over QUIC connection
5. Routes to nginx:80 on internal Docker network
6. NGINX checks if static asset → serves from cache (/_next/static/)
7. Dynamic request proxied to brewhaus-app:3000
8. Next.js App Router handles route → RSC renders on server
9. tRPC call if data needed → Prisma query → PostgreSQL
10. Response streamed back to browser
11. React hydrates on client
```

---

## Data Flow — AI Recommendation

```
User completes quiz
       ↓
Claude Haiku (claude-haiku-4-5)
  → Receives 5 Q&A pairs
  → Returns taste profile JSON
       ↓
OpenAI text-embedding-3-small
  → Profile text → 1536-dim vector
       ↓
PostgreSQL + pgvector
  → INSERT into taste_profiles
  → Cosine similarity search:
    SELECT id FROM products
    ORDER BY embedding <=> $vector
    LIMIT 20
       ↓
Claude Sonnet (claude-sonnet-4-5)
  → Re-ranks 20 candidates
  → Applies: stock, season, tier, history
  → Returns final 4-8 products
       ↓
Response to client
  + Personalised brew guide (streaming)
  + XP awarded (+50 for quiz completion)
```

---

## Networking

### Internal Docker Network

All containers join `brewhaus-net` (bridge driver). Services reference each
other by container name as DNS:

```
brewhaus-app → postgres:5432
brewhaus-app → redis:6379
nginx        → brewhaus-app:3000
cloudflared  → nginx:80
worker       → redis:6379
worker       → postgres:5432
```

### External — Cloudflare Tunnel

```
Internet → Cloudflare Edge (anycast)
         → Encrypted QUIC tunnel
         → cloudflared daemon (outbound connection only)
         → nginx:80 (Docker internal)
```

No firewall rules needed. No port forwarding. No public IP exposure.

---

## Scalability Considerations

| Bottleneck              | Current Solution            | Scale Path                    |
|-------------------------|-----------------------------|-------------------------------|
| App server              | Single Node.js container    | Add replicas + load balancer  |
| Database connections    | Prisma connection pooling   | Add PgBouncer sidecar         |
| Redis memory            | 256MB limit, LRU eviction   | Increase or add Upstash       |
| AI API calls            | Claude rate limits          | Queue via BullMQ + retry      |
| Static assets           | Cloudflare CDN cache        | Already solved                |
| Search                  | DB full-text search         | Add Typesense container       |

---

*Next: [03 — Database Schema →](03-database-schema.md)*
