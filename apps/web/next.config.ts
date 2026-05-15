import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@app/ui", "@app/contracts", "@app/config"],
};

export default nextConfig;
