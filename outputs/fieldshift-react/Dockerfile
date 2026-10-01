FROM node:24-alpine AS pnpm-base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.19.0 --activate

FROM pnpm-base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY index.html vite.config.ts tsconfig*.json ./
COPY src ./src
COPY server ./server
RUN pnpm build

FROM pnpm-base AS production-dependencies
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/server ./server
USER node
EXPOSE 4175
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4175) + '/healthz', { signal: AbortSignal.timeout(2500) }).then(response => { if (!response.ok) process.exit(1) }).catch(() => process.exit(1))"
CMD ["node", "server/index.mjs"]
