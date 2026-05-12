#!/usr/bin/env bash
# =============================================================================
# Brewhaus — Full Setup Script
# Ice Legends Enterprises · icelegends.cloud
# =============================================================================
set -euo pipefail

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

banner() {
  echo ""
  echo -e "${CYAN}╔═══════════════════════════════════════════════╗${NC}"
  echo -e "${CYAN}║   BREWHAUS SETUP · ICE LEGENDS ENTERPRISES    ║${NC}"
  echo -e "${CYAN}╚═══════════════════════════════════════════════╝${NC}"
  echo ""
}

step() { echo -e "\n${CYAN}▶ $1${NC}"; }
ok()   { echo -e "${GREEN}  ✓ $1${NC}"; }
warn() { echo -e "${YELLOW}  ⚠ $1${NC}"; }
fail() { echo -e "${RED}  ✗ $1${NC}"; exit 1; }

# ─── Prerequisites check ──────────────────────────────────────────────────────
check_prerequisites() {
  step "Checking prerequisites..."

  command -v docker  >/dev/null 2>&1 || fail "Docker not found. Install from https://docs.docker.com/get-docker/"
  command -v docker compose >/dev/null 2>&1 || fail "Docker Compose v2 not found."

  DOCKER_VERSION=$(docker --version | grep -oP '[\d.]+' | head -1)
  ok "Docker $DOCKER_VERSION found"

  COMPOSE_VERSION=$(docker compose version | grep -oP '[\d.]+' | head -1)
  ok "Docker Compose $COMPOSE_VERSION found"
}

# ─── Environment file ─────────────────────────────────────────────────────────
setup_env() {
  step "Setting up environment..."

  if [ -f .env ]; then
    warn ".env already exists — skipping (delete and re-run to regenerate)"
    return
  fi

  if [ ! -f .env.example ]; then
    fail ".env.example not found. Are you in the project root?"
  fi

  cp .env.example .env

  # Generate secrets automatically
  NEXTAUTH_SECRET=$(openssl rand -base64 32)
  DB_PASS=$(openssl rand -base64 24 | tr -d '/+=')

  # Replace placeholder values
  sed -i.bak "s|run: openssl rand -base64 32|${NEXTAUTH_SECRET}|g" .env
  sed -i.bak "s|CHANGE_ME_STRONG_PASSWORD|${DB_PASS}|g"            .env
  sed -i.bak "s|postgresql://brewhaus:CHANGE_ME@|postgresql://brewhaus:${DB_PASS}@|g" .env
  rm -f .env.bak

  ok ".env created with auto-generated secrets"
  warn "You still need to fill in: CF_TUNNEL_TOKEN, ANTHROPIC_API_KEY, STRIPE_SECRET_KEY, RESEND_API_KEY"
  echo ""
  echo "  Edit .env now, then re-run this script."
  echo ""
  exit 0
}

# ─── Cloudflare Tunnel token check ────────────────────────────────────────────
check_tunnel_token() {
  step "Checking Cloudflare Tunnel token..."

  if grep -q "your-cloudflare-tunnel-token" .env; then
    fail "CF_TUNNEL_TOKEN not set in .env. Run scripts/tunnel-setup.sh for instructions."
  fi
  ok "CF_TUNNEL_TOKEN is set"
}

# ─── Build and start containers ───────────────────────────────────────────────
start_containers() {
  step "Building Docker images..."
  docker compose build --no-cache
  ok "Images built"

  step "Starting containers..."
  docker compose up -d
  ok "Containers started"

  step "Waiting for health checks..."
  echo "  Waiting for postgres..."
  for i in {1..30}; do
    if docker compose exec -T postgres pg_isready -U brewhaus -d brewhaus_prod >/dev/null 2>&1; then
      ok "PostgreSQL ready"
      break
    fi
    sleep 2
    if [ $i -eq 30 ]; then fail "PostgreSQL failed to start after 60s"; fi
  done

  echo "  Waiting for redis..."
  for i in {1..15}; do
    if docker compose exec -T redis redis-cli ping >/dev/null 2>&1; then
      ok "Redis ready"
      break
    fi
    sleep 2
    if [ $i -eq 15 ]; then fail "Redis failed to start after 30s"; fi
  done

  echo "  Waiting for Next.js app..."
  for i in {1..30}; do
    if docker compose exec -T brewhaus-app wget -q --spider http://localhost:3000/api/health >/dev/null 2>&1; then
      ok "Next.js app ready"
      break
    fi
    sleep 3
    if [ $i -eq 30 ]; then fail "Next.js app failed to start after 90s"; fi
  done
}

# ─── Database setup ───────────────────────────────────────────────────────────
setup_database() {
  step "Running database migrations..."
  docker compose exec -T brewhaus-app npx prisma migrate deploy
  ok "Migrations applied"

  step "Seeding database..."
  docker compose exec -T brewhaus-app npx prisma db seed
  ok "Database seeded (products + badges)"
}

# ─── Verify ───────────────────────────────────────────────────────────────────
verify() {
  step "Verifying deployment..."

  HEALTH=$(docker compose exec -T brewhaus-app wget -qO- http://localhost:3000/api/health 2>/dev/null || echo "error")

  if echo "$HEALTH" | grep -q '"status":"healthy"'; then
    ok "Health check passed"
  else
    warn "Health check returned: $HEALTH"
  fi

  echo ""
  docker compose ps
}

# ─── Summary ──────────────────────────────────────────────────────────────────
summary() {
  echo ""
  echo -e "${GREEN}╔═══════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║             SETUP COMPLETE! 🧊                 ║${NC}"
  echo -e "${GREEN}╚═══════════════════════════════════════════════╝${NC}"
  echo ""
  echo "  Site:         https://brewhaus.icelegends.cloud"
  echo "  Health:       https://brewhaus.icelegends.cloud/api/health"
  echo ""
  echo "  Useful commands:"
  echo "    docker compose ps              — check container status"
  echo "    docker compose logs -f         — follow all logs"
  echo "    docker compose logs cloudflared — check tunnel status"
  echo "    docker compose down            — stop all containers"
  echo ""
  echo "  Ice Legends Enterprises · icelegends.cloud"
  echo ""
}

# ─── Run ──────────────────────────────────────────────────────────────────────
banner
check_prerequisites
setup_env
check_tunnel_token
start_containers
setup_database
verify
summary
