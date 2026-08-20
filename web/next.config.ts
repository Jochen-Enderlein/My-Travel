import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces a minimal .next/standalone server bundle (only the node_modules
  // actually needed at runtime) for a small, fast Docker image.
  output: "standalone",
};

export default nextConfig;
