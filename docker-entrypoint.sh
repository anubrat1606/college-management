#!/bin/sh
# Boots the server. If Litestream is configured (LITESTREAM_BUCKET set), it first
# restores the SQLite DB from object storage, then runs the server under continuous
# replication so data survives redeploys. Otherwise it runs the server directly.
set -e

export DB_PATH="${DB_PATH:-/app/server/data/campus.db}"
mkdir -p "$(dirname "$DB_PATH")" /app/server/uploads

if [ -n "$LITESTREAM_BUCKET" ]; then
  echo "Litestream enabled — restoring $DB_PATH from replica (if one exists)…"
  litestream restore -if-replica-exists "$DB_PATH"
  echo "Starting server under Litestream replication…"
  exec litestream replicate -exec "node /app/server/src/index.js"
else
  echo "Litestream not configured — running without replication (data is ephemeral)."
  exec node /app/server/src/index.js
fi
