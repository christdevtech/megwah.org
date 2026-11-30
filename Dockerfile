# Production multi-stage Dockerfile for MegWah (Payload CMS 3.x + Next.js Standalone on Azure Container Apps)
FROM node:22.23.5-alpine AS base
RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

# 1. Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

# 2. Build Next.js + Payload standalone bundle
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
# Build-time placeholder secrets (never persisted into runtime container env; real secrets injected via Azure Container Apps)
ARG NEXT_PUBLIC_SERVER_URL=https://megwah.org
ENV NEXT_PUBLIC_SERVER_URL=${NEXT_PUBLIC_SERVER_URL}
ENV PAYLOAD_SECRET=build-time-placeholder-secret-only
ENV DATABASE_URL=mongodb://127.0.0.1:27017/megwah
ENV MONGODB_CONNECT_TIMEOUT_MS=500

RUN pnpm run build

# 3. Minimal non-root production runner
FROM node:22.23.5-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
RUN mkdir -p .next public/media && chown -R nextjs:nodejs .next public/media

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
