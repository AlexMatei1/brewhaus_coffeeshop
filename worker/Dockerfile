# =============================================================================
# Brewhaus — Worker Dockerfile (BullMQ background processor)
# Ice Legends Enterprises · icelegends.cloud
# =============================================================================

FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 brewhaus \
 && adduser  --system --uid 1001 --ingroup brewhaus brewhaus

COPY package.json package-lock.json* ./
RUN npm ci

COPY --chown=brewhaus:brewhaus src ./src
COPY --chown=brewhaus:brewhaus tsconfig.json ./

USER brewhaus

CMD ["npx", "tsx", "src/index.ts"]
