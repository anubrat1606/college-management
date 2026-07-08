# ---------- build the client ----------
FROM node:20-bookworm-slim AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ---------- server runtime (also serves the built client) ----------
FROM node:20-bookworm-slim
WORKDIR /app
# build tools for better-sqlite3 native module
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev
COPY server/ ./server/
COPY --from=client /app/client/dist ./client/dist
ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000
CMD ["node", "server/src/index.js"]
