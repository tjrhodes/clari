# Deploying clari to the VPS

clari runs on the OVH VPS as its own `clari` user, behind nginx, kept alive
by PM2, using the MongoDB already there. Address: https://clari.tomrhodes.it

Everything of clari's lives in `/home/clari`: the app in `~/app`, its
secrets in `~/app/.env.production.local`, PM2's state in `~/.pm2`. The
user has no sudo, so if clari were ever compromised it couldn't touch the
rest of the server.

## First time only

1. **DNS:** an A record `clari.tomrhodes.it` → the VPS (done).
2. **The clari user** (`ssh tjrhodes`, then):
   ```
   sudo adduser --disabled-password --gecos "" clari
   sudo mkdir -p /home/clari/.ssh
   sudo cp ~/.ssh/authorized_keys /home/clari/.ssh/
   sudo chown -R clari:clari /home/clari/.ssh
   sudo chmod 700 /home/clari/.ssh && sudo chmod 600 /home/clari/.ssh/authorized_keys
   ```
   On box, add to `~/.ssh/config` (copy HostName from your `tjrhodes` entry):
   ```
   Host clari-vps
     HostName <same as tjrhodes>
     User clari
   ```
   Check with `ssh clari-vps whoami` (should say `clari`).
3. **Node and PM2 for that user:** `ssh clari-vps 'node -v; pm2 -v'`.
   Node must be 20.9 or newer. If either is missing for `clari` (for
   example Node was installed with nvm under your own user), install it
   for clari too. Then make PM2 start on boot: run `pm2 startup` as clari
   and paste the `sudo …` line it prints into your own (sudo) session.
4. **Secrets:** as clari, `mkdir -p ~/app` and create
   `~/app/.env.production.local`:
   ```
   ANTHROPIC_API_KEY=sk-ant-…
   MONGODB_URI=mongodb://127.0.0.1:27017/clari
   BETTER_AUTH_SECRET=…            # a NEW one: openssl rand -base64 32
   BETTER_AUTH_URL=https://clari.tomrhodes.it
   CLARI_PHOTO_FOLDER=/home/clari/photos
   GOOGLE_CLIENT_ID=…
   GOOGLE_CLIENT_SECRET=…
   ```
   then `chmod 600 ~/app/.env.production.local`. (If the VPS's Mongo
   needs a username and password, put them in MONGODB_URI.)
5. **nginx** (as yourself, with sudo): copy `deploy/nginx-clari.conf` to
   `/etc/nginx/sites-available/clari`,
   `sudo ln -s /etc/nginx/sites-available/clari /etc/nginx/sites-enabled/`,
   `sudo nginx -t && sudo systemctl reload nginx`,
   then `sudo certbot --nginx -d clari.tomrhodes.it`.
   The app listens on 127.0.0.1:3100; if WiNK already uses 3100, change
   it here and in `deploy/ecosystem.config.cjs`.
6. **Google:** in the OAuth client, add
   - origin `https://clari.tomrhodes.it`
   - redirect URI `https://clari.tomrhodes.it/api/auth/callback/google`
7. **From box:** `./deploy/deploy.sh`

## Every time after

From the clari folder on box: `./deploy/deploy.sh`
