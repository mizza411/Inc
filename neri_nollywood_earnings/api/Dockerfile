# NERI API image. Node 20 LTS, non-root runtime.
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev

FROM node:20-alpine
RUN addgroup -S neri && adduser -S neri -G neri
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY migrations ./migrations
COPY scripts ./scripts
RUN mkdir -p /app/storage && chown -R neri:neri /app/storage
USER neri
EXPOSE 4000
CMD ["node", "src/server.js"]
