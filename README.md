# Brewhaus — Enterprise Technical Specification Package
### Prepared by Ice Legends Enterprises

> **Version:** 1.0.0 | **Date:** May 2026 | **Domain:** brewhaus.icelegends.cloud  
> **Contact:** alexmatei@icelegends.cloud | **Website:** icelegends.cloud

---

## Package Contents

This package contains the complete enterprise-grade technical specification,
system architecture, deployment documentation, and setup scripts for the
Brewhaus specialty coffee marketplace.

```
brewhaus-spec/
├── README.md                          ← You are here
│
├── docs/
│   ├── 01-executive-summary.md        ← Business overview & goals
│   ├── 02-system-architecture.md      ← Full architecture specification
│   ├── 03-database-schema.md          ← PostgreSQL + pgvector schema
│   ├── 04-api-specification.md        ← tRPC + REST API reference
│   ├── 05-ai-engine.md                ← AI recommendation engine spec
│   ├── 06-gamification-system.md      ← XP, levels, badges spec
│   ├── 07-subscription-system.md      ← Stripe subscription architecture
│   ├── 08-security-compliance.md      ← Security, GDPR, PCI DSS
│   ├── 09-frontend-design-system.md   ← Ice Cave UI specification
│   └── 10-testing-strategy.md         ← Testing approach & coverage targets
│
├── architecture/
│   ├── system-overview.md             ← Layer-by-layer architecture
│   ├── data-flow.md                   ← Request lifecycle diagrams
│   ├── docker-topology.md             ← Container network topology
│   └── deployment-environments.md     ← Dev / staging / production
│
├── docker/
│   ├── docker-compose.yml             ← Production compose file
│   ├── docker-compose.dev.yml         ← Development override
│   ├── Dockerfile                     ← Multi-stage Next.js build
│   ├── nginx/
│   │   └── nginx.conf                 ← NGINX reverse proxy config
│   └── worker/
│       └── Dockerfile                 ← BullMQ worker container
│
├── configs/
│   ├── .env.example                   ← All environment variables
│   ├── .env.production.example        ← Production-specific variables
│   ├── prisma-schema.prisma           ← Full database schema
│   ├── tailwind.config.ts             ← Ice Cave design tokens
│   └── next.config.ts                 ← Next.js production config
│
├── scripts/
│   ├── setup.sh                       ← One-command full setup
│   ├── deploy.sh                      ← Zero-downtime deployment
│   ├── backup.sh                      ← Database backup script
│   ├── tunnel-setup.sh                ← Cloudflare Tunnel setup guide
│   └── seed-db.ts                     ← Database seed (products + badges)
│
└── diagrams/
    ├── architecture-overview.txt      ← ASCII system architecture
    ├── docker-network.txt             ← Docker container topology
    ├── database-erd.txt               ← Entity relationship diagram
    ├── request-lifecycle.txt          ← Full request flow
    └── ai-pipeline.txt                ← AI recommendation pipeline
```

---

## Quick Navigation

| I want to...                        | Go to                                   |
|-------------------------------------|-----------------------------------------|
| Understand the system               | `docs/01-executive-summary.md`          |
| See the full architecture           | `docs/02-system-architecture.md`        |
| Set up the database                 | `docs/03-database-schema.md`            |
| Understand the API                  | `docs/04-api-specification.md`          |
| Configure AI features               | `docs/05-ai-engine.md`                  |
| Deploy to production                | `scripts/deploy.sh`                     |
| Set up Cloudflare Tunnel            | `scripts/tunnel-setup.sh`              |
| Run everything locally              | `scripts/setup.sh`                      |
| See security requirements           | `docs/08-security-compliance.md`        |
| Understand the UI design system     | `docs/09-frontend-design-system.md`     |

---

## 5-Minute Start

```bash
# 1. Copy environment file and fill in your values
cp configs/.env.example .env

# 2. Run the automated setup script
chmod +x scripts/setup.sh && ./scripts/setup.sh

# 3. Site is live at:
#    https://brewhaus.icelegends.cloud
```

---

*© 2026 Ice Legends Enterprises · icelegends.cloud · alexmatei@icelegends.cloud*
