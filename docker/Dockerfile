# =============================================================================
# Brewhaus — Multi-Stage Dockerfile
# Ice Legends Enterprises · icelegends.cloud
# =============================================================================

# ─── Stage 1: Install dependencies ───────────────────────────────────────────
FROM node:20-alpine AS deps
LABEL stage="deps"

RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files first (Docker layer cache optimisation)
COPY package.json package-lock.json* ./

# Install all dependencies (including devDependencies for build)
RUN npm ci

# ─── Stage 2: Build the application ──────────────────────────────────────────
FROM node:20-alpine AS builder
LABEL stage="builder"

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Disable Next.js telemetry during build
ENV NEXT_TELEMETRY_DISABLED=1

# Dummy env vars so module-load code (Prisma, NextAuth) can initialize during build.
# Real values come from docker-compose at runtime — these are NEVER used.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"
ENV NEXTAUTH_SECRET="build-time-placeholder-not-used-at-runtime"
ENV NEXTAUTH_URL="http://localhost:3000"

# Build with standalone output (required for minimal runner)
RUN npm run build

# ─── Stage 3: Production runner (minimal attack surface) ─────────────────────
FROM node:20-alpine AS runner
LABEL maintainer="Ice Legends Enterprises <alexmatei@icelegends.cloud>"
LABEL version="1.0.0"

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create non-root system user
RUN addgroup --system --gid 1001 brewhaus \
 && adduser  --system --uid 1001 --ingroup brewhaus brewhaus

# Copy standalone build output
COPY --from=builder --chown=brewhaus:brewhaus /app/public           ./public
COPY --from=builder --chown=brewhaus:brewhaus /app/.next/standalone ./
COPY --from=builder --chown=brewhaus:brewhaus /app/.next/static     ./.next/static

# Copy Prisma client (needed at runtime)
COPY --from=builder --chown=brewhaus:brewhaus /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=brewhaus:brewhaus /app/prisma           ./prisma

USER brewhaus

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
