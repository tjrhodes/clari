import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Other devices on the home network allowed to load the dev server,
  // e.g. CLARI_DEV_ORIGINS=192.168.1.26 in .env.local (comma-separated).
  allowedDevOrigins: process.env.CLARI_DEV_ORIGINS?.split(",") ?? [],
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
