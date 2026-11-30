import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["169.254.83.107"],
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
