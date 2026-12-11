import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: { serverActions: { bodySizeLimit: "12mb" } },
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  // El worker del mapa pesa ~500 KB: que el navegador lo guarde una semana.
  async headers() {
    return [{ source: "/maplibre/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] }];
  },
};

export default nextConfig;
