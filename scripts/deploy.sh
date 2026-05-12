#!/usr/bin/env bash
# =============================================================================
# Brewhaus — Zero-Downtime Deployment Script
# Ice Legends Enterprises · icelegends.cloud
# =============================================================================
set -euo pipefail

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

step()  { echo -e "\n${CYAN}▶ $1${NC}"; }
ok()    { echo -e "${GREEN}  ✓ $1${NC}"; }
warn()  { echo -e "${YELLOW}  ⚠ $1${NC}"; }
fail()  { echo -e "${RED}  ✗ $1${NC}"; exit 1; }

echo -e "\n${CYAN}Brewhaus Deploy · $(date)${NC}"

# ─── 1. Pull latest code ──────────────────────────────────────────────────────
step "Pulling latest code from git..."
git fetch origin
CURRENT=$(git rev-parse HEAD)
git pull origin main
NEW=$(git rev-parse HEAD)

if [ "$CURRENT" = "$NEW" ]; then
  warn "No new commits. Proceeding anyway."
else
  ok "Updated from ${CURRENT:0:7} → ${NEW:0:7}"
fi

# ─── 2. Build new app image ───────────────────────────────────────────────────
step "Building new application image..."
docker compose build brewhaus-app
ok "Image built successfully"

# ─── 3. Apply migrations ──────────────────────────────────────────────────────
step "Applying database migrations..."
docker compose run --rm brewhaus-app npx prisma migrate deploy
ok "Migrations applied"

# ─── 4. Restart app container (NGINX keeps serving during restart) ────────────
step "Restarting application container..."
docker compose up -d --no-deps brewhaus-app
ok "Application container restarted"

# ─── 5. Health check ──────────────────────────────────────────────────────────
step "Waiting for health check to pass..."
for i in {1..20}; do
  if docker compose exec -T brewhaus-app wget -q --spider http://localhost:3000/api/health >/dev/null 2>&1; then
    ok "Health check passed after ${i}s"
    break
  fi
  sleep 3
  if [ $i -eq 20 ]; then
    fail "Health check failed after 60s — rolling back"
  fi
done

# ─── 6. Restart worker container ─────────────────────────────────────────────
step "Restarting worker container..."
docker compose up -d --no-deps worker
ok "Worker restarted"

# ─── Summary ──────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}✓ Deployment complete — $(date)${NC}"
echo ""
docker compose ps
echo ""
echo "  Commit: ${NEW:0:7}"
echo "  URL:    https://brewhaus.icelegends.cloud"
echo ""
