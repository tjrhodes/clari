#!/usr/bin/env bash
# Sends clari to the VPS and restarts it. Run from the clari folder on box:
#   ./deploy/deploy.sh
# Uses the `tjrhodes` SSH host. Builds on the VPS, so native packages match
# its system. Secrets (.env*) and local data are never sent.
set -euo pipefail

VPS="tjrhodes"
APP_FOLDER="apps/clari"   # inside the VPS user's home folder

echo "Sending the code…"
rsync -az --delete \
  --exclude node_modules --exclude .next --exclude '.env*' --exclude .git \
  ./ "$VPS:$APP_FOLDER/"

echo "Installing, building and restarting on the VPS…"
ssh "$VPS" "cd $APP_FOLDER && npm ci --no-audit --no-fund && npm run build && (pm2 restart clari || pm2 start deploy/ecosystem.config.cjs) && pm2 save"

echo "Done: https://clari.tomrhodes.it"
