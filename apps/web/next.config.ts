import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@app/auth", "@app/config", "@app/contracts", "@app/database", "@app/ui"],
  serverExternalPackages: ["@prisma/client", "prisma"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/proxy/:path*",
        destination: `${process.env.API_BASE_URL || "http://localhost:3001"}/:path*`,
      },
    ];
  },
  webpack: (config) => config,
};

export default nextConfig;
