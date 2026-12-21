import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The demo has no backend, so it is built as static files.
  output: "export",
};

export default nextConfig;
