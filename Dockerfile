FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY astro.config.mjs tsconfig.json ./
COPY public ./public
COPY src ./src
COPY scripts/check-site.mjs scripts/prepare-images.mjs ./scripts/

ARG PUBLIC_YANDEX_METRIKA_ID
ENV PUBLIC_YANDEX_METRIKA_ID=$PUBLIC_YANDEX_METRIKA_ID

ARG PUBLIC_BUILD_SHA
RUN PUBLIC_BUILD_SHA="$PUBLIC_BUILD_SHA" npm run build && node scripts/check-site.mjs

FROM node:24-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY server.mjs ./server.mjs
COPY --from=build /app/dist ./dist

USER node

EXPOSE 8080

CMD ["node", "server.mjs"]
