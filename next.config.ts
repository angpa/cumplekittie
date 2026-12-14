import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    serverActions: {
      allowedOrigins: [
        "cumplekittie.drukgames.com",
        "rough-dream-8e5a.pangarano.workers.dev",
        "cumplekittie-boyharsher-691507562206.us-central1.run.app",
      ],
    },
  },
};

export default nextConfig;
