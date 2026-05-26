import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "localhost" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  serverExternalPackages: ["pdf-parse", "mammoth"],
};

export default nextConfig;
