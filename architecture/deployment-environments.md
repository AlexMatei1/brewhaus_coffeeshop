# Deployment Environments

## Development (Local)

```
URL:            http://localhost:3000
Next.js:        npm run dev (hot reload)
Database:       docker compose -f docker-compose.dev.yml up postgres redis
Auth:           NEXTAUTH_URL=http://localhost:3000
Stripe:         stripe listen --forward-to localhost:3000/api/webhooks/stripe
AI:             Same API keys (use sparingly to control costs)
```

### Local dev docker-compose (postgres + redis only)

```yaml
# docker-compose.dev.yml
services:
  postgres:
    image: pgvector/pgvector:pg16
    ports: ["5432:5432"]        # exposed for local Prisma Studio access
    environment:
      POSTGRES_DB:       brewhaus_dev
      POSTGRES_USER:     brewhaus
      POSTGRES_PASSWORD: devpassword
    volumes:
      - postgres_dev_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]        # exposed for local debugging

volumes:
  postgres_dev_data:
```

---

## Staging (Optional)

```
URL:            https://staging.brewhaus.icelegends.cloud
Tunnel:         Separate CF tunnel (brewhaus-staging)
Database:       Separate postgres container
Stripe:         Stripe TEST mode keys (sk_test_...)
AI:             Same API keys, reduced rate limits
Deploy:         git push origin staging → manual trigger
```

---

## Production

```
URL:            https://brewhaus.icelegends.cloud
Tunnel:         brewhaus-prod CF tunnel
Database:       pgvector/pgvector:pg16 (persistent named volume)
Stripe:         Stripe LIVE mode keys (sk_live_...)
AI:             Full API access
Deploy:         git push origin main → ./scripts/deploy.sh
Backup:         Daily at 3am via cron → ./scripts/backup.sh
```

### Production checklist

- [ ] .env filled with LIVE Stripe keys (sk_live_, pk_live_)
- [ ] CF_TUNNEL_TOKEN from Cloudflare dashboard
- [ ] NEXTAUTH_SECRET = `openssl rand -base64 32`
- [ ] Google OAuth redirect URI includes production URL
- [ ] Stripe webhook endpoint configured for production URL
- [ ] Resend domain (icelegends.cloud) verified
- [ ] Backup cron job scheduled
- [ ] HSTS preload submitted

---

## Environment Variable Differences

| Variable              | Development               | Production                          |
|-----------------------|---------------------------|-------------------------------------|
| `NEXTAUTH_URL`        | http://localhost:3000     | https://brewhaus.icelegends.cloud   |
| `DATABASE_URL`        | localhost:5432            | postgres:5432 (Docker service name) |
| `STRIPE_SECRET_KEY`   | sk_test_...               | sk_live_...                         |
| `NODE_ENV`            | development               | production                          |
| `CF_TUNNEL_TOKEN`     | not needed (direct :3000) | required                            |
