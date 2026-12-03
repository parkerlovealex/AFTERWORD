#!/usr/bin/env bash
# AFTERWORD deploy: resolve-or-create D1 + KV by name, apply schema/seed, deploy the Worker.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${CLOUDFLARE_API_TOKEN:?missing CLOUDFLARE_API_TOKEN}"
: "${CLOUDFLARE_ACCOUNT_ID:?missing CLOUDFLARE_ACCOUNT_ID}"
W="npx --yes wrangler@4"
pick() { python3 -c "import sys,json; d=json.load(sys.stdin); print(next((x.get('$2','') for x in d if x.get('$3')=='$4'),''))" 2>/dev/null || true; }
D1_ID=$($W d1 list --json | pick x uuid name velvet-db)
if [ -z "$D1_ID" ]; then echo "Creating D1 velvet-db"; $W d1 create velvet-db >/dev/null; D1_ID=$($W d1 list --json | pick x uuid name velvet-db); fi
[ -n "$D1_ID" ] || { echo "ERROR: could not resolve D1 id"; exit 1; }
KV_ID=$($W kv namespace list | pick x id title VELVET_CONFIG)
if [ -z "$KV_ID" ]; then echo "Creating KV VELVET_CONFIG"; $W kv namespace create VELVET_CONFIG >/dev/null; KV_ID=$($W kv namespace list | pick x id title VELVET_CONFIG); fi
[ -n "$KV_ID" ] || { echo "ERROR: could not resolve KV id"; exit 1; }
echo "D1=$D1_ID KV=$KV_ID"
sed -e "s/__D1_ID__/$D1_ID/" -e "s/__KV_ID__/$KV_ID/" wrangler.template.toml > wrangler.toml
$W d1 execute DB --remote --file=db/schema.sql
$W d1 execute DB --remote --file=db/seed.sql
$W d1 execute DB --remote --file=db/seed-stories.sql
$W deploy
echo "AFTERWORD DEPLOY DONE"
