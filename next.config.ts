import { randomBytes } from "node:crypto";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fallback signing key for the demo's API tokens, random per build so no shared
  // default ever ships. A runtime API_TOKEN_SECRET (App Runner / ECS secret) takes
  // precedence. Only read from server-only code (src/lib/server/token.ts).
  env: {
    BUILD_TOKEN_SECRET: randomBytes(32).toString("hex"),
  },
  // Self-contained server bundle for containers (AWS App Runner / ECS). See Dockerfile.
  output: "standalone",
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
