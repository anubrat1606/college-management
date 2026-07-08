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
# build tools for better-sqlite3 native module + litestream for durable SQLite replication
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ curl ca-certificates \
 && curl -sfL https://github.com/benbjohnson/litestream/releases/download/v0.3.13/litestream-v0.3.13-linux-amd64.deb -o /tmp/litestream.deb \
 && dpkg -i /tmp/litestream.deb \
 && rm /tmp/litestream.deb \
 && rm -rf /var/lib/apt/lists/*
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev
COPY server/ ./server/
COPY --from=client /app/client/dist ./client/dist
COPY litestream.yml /etc/litestream.yml
COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
ENV NODE_ENV=production
ENV PORT=4000
ENV DB_PATH=/app/server/data/campus.db
EXPOSE 4000
CMD ["/app/docker-entrypoint.sh"]
