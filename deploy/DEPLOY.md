# Deploying clari to the VPS

clari runs on the OVH VPS behind nginx, kept alive by PM2, with the
MongoDB already there. Address: https://clari.tomrhodes.it

## First time only

1. **DNS:** add an A record `clari.tomrhodes.it` pointing at the VPS's IP.
2. **On the VPS** (`ssh tjrhodes`):
   - Check Node is 20.9 or newer: `node -v`. PM2: `pm2 -v`.
   - `mkdir -p ~/apps/clari`
   - Create `~/apps/clari/.env.production.local` with:
     ```
     ANTHROPIC_API_KEY=sk-ant-…
     MONGODB_URI=mongodb://127.0.0.1:27017/clari
     BETTER_AUTH_SECRET=…            # a NEW one: openssl rand -base64 32
     BETTER_AUTH_URL=https://clari.tomrhodes.it
     GOOGLE_CLIENT_ID=…
     GOOGLE_CLIENT_SECRET=…
     ```
     (If the VPS's Mongo needs a username and password, put them in MONGODB_URI.)
   - `chmod 600 ~/apps/clari/.env.production.local`
3. **nginx:** copy `deploy/nginx-clari.conf` to `/etc/nginx/sites-available/clari`,
   `sudo ln -s /etc/nginx/sites-available/clari /etc/nginx/sites-enabled/`,
   `sudo nginx -t && sudo systemctl reload nginx`,
   then `sudo certbot --nginx -d clari.tomrhodes.it`.
4. **Google:** in the OAuth client, add
   - origin `https://clari.tomrhodes.it`
   - redirect URI `https://clari.tomrhodes.it/api/auth/callback/google`
5. **From box:** `./deploy/deploy.sh`

## Every time after

From the clari folder on box: `./deploy/deploy.sh`
