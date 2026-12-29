import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["192.168.169.1", "127.0.0.1", "localhost"],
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
  experimental: {
    agentUpgrade: "security",
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  async rewrites() {
    const backendBase = (
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "https://pulseid-api-566271518532.europe-west1.run.app"
    ).replace(/\/+$/, "");
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendBase}/api/v1/:path*`,
      },
      {
        source: "/api/OCR/:path*",
        destination: `${backendBase}/api/OCR/:path*`,
      },
      {
        source: "/api/AIAssistant/:path*",
        destination: `${backendBase}/api/AIAssistant/:path*`,
      },
    ];
  },
};

export default nextConfig;
