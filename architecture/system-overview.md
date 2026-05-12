# System Overview — Architecture Reference

## Container Topology

```
╔══════════════════════════════════════════════════════╗
║           brewhaus-net (Docker bridge)               ║
║                                                      ║
║  ┌─────────────┐     ┌──────────────────────────┐   ║
║  │ cloudflared │────▶│         nginx            │   ║
║  │ (CF tunnel) │     │   (nginx:1.25-alpine)    │   ║
║  └─────────────┘     │   port 80 (internal)     │   ║
║         ▲            └──────────────┬───────────┘   ║
║         │                           │               ║
║   Cloudflare Edge                   │               ║
║   (public internet)       ┌─────────▼───────────┐  ║
║                           │   brewhaus-app      │  ║
║                           │   (node:20-alpine)  │  ║
║                           │   port 3000         │  ║
║                           └──┬──────┬───────────┘  ║
║                              │      │               ║
║         ┌────────────────────┘      └──────────┐   ║
║         │                                       │   ║
║  ┌──────▼────────┐                    ┌─────────▼─┐ ║
║  │   postgres    │                    │   redis   │ ║
║  │ pgvector:pg16 │                    │ 7-alpine  │ ║
║  │ port 5432     │                    │ port 6379 │ ║
║  └───────────────┘                    └─────┬─────┘ ║
║                                             │       ║
║                                    ┌────────▼─────┐ ║
║                                    │    worker    │ ║
║                                    │ (BullMQ job  │ ║
║                                    │  processor)  │ ║
║                                    └──────────────┘ ║
╚══════════════════════════════════════════════════════╝

HOST MACHINE
  - Zero open ports (no -p mappings)
  - All traffic via cloudflared outbound QUIC
```

## Volume Mounts

```
postgres_data  → /var/lib/postgresql/data  (named volume, persistent)
redis_data     → /data                     (named volume, persistent)
./nginx/nginx.conf → /etc/nginx/nginx.conf (read-only config mount)
./sql/init.sql → /docker-entrypoint-initdb.d/ (first-run SQL init)
```

## Environment Variable Flow

```
.env file (host)
    │
    ▼
docker-compose.yml (reads via ${VAR} syntax)
    │
    ├──▶ brewhaus-app environment section
    ├──▶ cloudflared environment section
    ├──▶ postgres environment section
    └──▶ worker environment section
```

## Health Check Chain

```
Docker checks brewhaus-app health every 30s:
  wget -q --spider http://localhost:3000/api/health

/api/health checks:
  1. Prisma: SELECT 1 → postgres
  2. Redis: PING → redis
  → Returns 200 if both OK, 503 if either fails

Docker restart policy: unless-stopped
  → Auto-restarts any failed container
```
