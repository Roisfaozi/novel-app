import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@app/auth", "@app/config", "@app/contracts", "@app/database", "@app/ui"],
  serverExternalPackages: ["@prisma/client", "prisma"],
  webpack: (config) => config,
};

export default nextConfig;
