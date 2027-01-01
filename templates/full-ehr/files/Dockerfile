# The app in one image, for any server that runs containers. compose.yaml adds its database.
# No setting and no key goes in here: .dockerignore keeps them out, and the app reads them when it starts.
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 BUILD_FOR=docker
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* .npmrc* ./
RUN if [ -f pnpm-lock.yaml ]; then corepack enable && pnpm install --frozen-lockfile; elif [ -f yarn.lock ]; then corepack enable && yarn install; elif [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY . .
RUN mkdir -p public && npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/db ./db
# Not as root. The files belong to root, so the app can't change itself.
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --start-interval=2s CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
# The tables first. Each file in db runs once, also when two of these start together.
CMD ["sh", "-c", "if [ -n \"$DATABASE_URL\" ]; then node db/setup.mjs || exit 1; fi; exec node server.js"]
