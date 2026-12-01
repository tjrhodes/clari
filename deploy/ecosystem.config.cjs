/**
 * PM2 settings for clari on the VPS.
 *   First time:  pm2 start deploy/ecosystem.config.cjs && pm2 save
 *   After that:  pm2 restart clari
 * Secrets live in .env.production.local next to this repo on the VPS
 * (Next.js reads it at start). Never commit that file.
 */
module.exports = {
  apps: [
    {
      name: "clari",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3100 -H 127.0.0.1", // only nginx can reach it
      cwd: __dirname + "/..",
      env: { NODE_ENV: "production" },
      max_memory_restart: "400M",
    },
  ],
};
