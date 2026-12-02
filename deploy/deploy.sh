#!/usr/bin/env bash
# Sends clari to the VPS and restarts it. Run from the clari folder on box:
#   ./deploy/deploy.sh
# Logs in as the VPS's own `clari` user (SSH host alias `clari-vps`, see
# DEPLOY.md). Builds on the VPS, so native packages match its system.
# Anything .gitignore leaves out (secrets, notes with keys, node_modules,
# kept photos) is never sent: .gitignore is the one list of what stays home.
set -euo pipefail

VPS="${CLARI_VPS:-clari-vps}"
APP_FOLDER="app"   # /home/clari/app

echo "Sending the code…"
rsync -az --delete \
  --filter=':- .gitignore' \
  --exclude .git --exclude 'ANTHROPIC*' \
  ./ "$VPS:$APP_FOLDER/"

echo "Installing, building and restarting on the VPS…"
ssh "$VPS" "cd $APP_FOLDER && npm ci --no-audit --no-fund && npm run build && (pm2 restart clari || pm2 start deploy/ecosystem.config.cjs) && pm2 save"

echo "Done: https://clari.tomrhodes.it"
